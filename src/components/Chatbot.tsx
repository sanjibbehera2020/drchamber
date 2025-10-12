import React, { useState } from 'react';
import sendMessage from '../lib/gemini';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSendMessage = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput('');
    setLoading(true);

    const lowerCaseInput = input.toLowerCase();
    let botResponseText = "";

    if (lowerCaseInput.includes('inventory') || lowerCaseInput.includes('product')) {
      botResponseText = await handleDatabaseQuery('inventory');
    } else if (lowerCaseInput.includes('invoice')) {
      botResponseText = await handleDatabaseQuery('invoice');
    } else if (lowerCaseInput.includes('patient')) {
      botResponseText = await handleDatabaseQuery('patient');
    } else if (lowerCaseInput.includes('report') || lowerCaseInput.includes('analytics')) {
      botResponseText = await handleDatabaseQuery('report');
    } else {
      try {
        botResponseText = await sendMessage(input);
      } catch (error) {
        console.error("Error sending message to GenAI:", error);
        botResponseText = "Failed to get a response from AI.";
      }
    }

    const botMessage: Message = { text: botResponseText, sender: 'bot' };
    setMessages((prevMessages) => [...prevMessages, botMessage]);
    setLoading(false);
  };

  const handleDatabaseQuery = async (type: string): Promise<string> => {
    let apiUrl = '';
    let responseText = '';

    try {
      switch (type) {
        case 'inventory':
          apiUrl = '/api/products'; // Assuming products is inventory
          break;
        case 'invoice':
          apiUrl = '/api/invoices';
          break;
        case 'patient':
          apiUrl = '/api/patients';
          break;
        case 'report':
          apiUrl = '/api/reports';
          break;
        default:
          return "I can't find information for that category.";
      }

      const res = await fetch(apiUrl);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${type} data.`);
      }
      const data = await res.json();

      // Basic formatting for now, can be improved with more sophisticated parsing
      if (Array.isArray(data)) {
        if (data.length > 0) {
          responseText = `Here are some ${type} details:\n`;
          data.slice(0, 5).forEach((rawItem: unknown) => {
            const item = (rawItem as Record<string, unknown>) || {};
            const id = item.id ?? 'N/A';
            const name = (item.name as string) || (item.invoice_id_string as string) || (item.product_name as string) || 'N/A';
            responseText += `- ID: ${id}, Name: ${name}\n`;
            if (type === 'invoice') {
              const totalVal = Number(item.total ?? 0);
              const status = String(item.status ?? 'N/A');
              responseText += `  - Total: \u20b9${totalVal.toFixed(2)}, Status: ${status}\n`;
            } else if (type === 'inventory') {
              const quantity = Number(item.quantity ?? 0);
              const priceVal = Number(item.price ?? 0);
              responseText += `  - Quantity: ${quantity}, Price: \u20b9${priceVal.toFixed(2)}\n`;
            }
          });
          if (data.length > 5) {
            responseText += `... and ${data.length - 5} more.`;
          }
        } else {
          responseText = `No ${type} found.`;
        }
      } else if (typeof data === 'object' && data !== null) {
        // For reports API which returns an object
        responseText = `Here is a summary of your reports:\n`;
        responseText += `- Total Revenue: ₹${Number(data.totalRevenue ?? 0).toFixed(2)}\n`;
        responseText += `- Total Invoices: ${Number(data.totalInvoices ?? 0)}\n`;
        responseText += `- Total Patients: ${Number(data.totalPatients ?? 0)}\n`;
        responseText += `- Low Stock Items: ${Number(data.lowStockItems ?? 0)}\n`;
        responseText += '- Sales Trends: ';
        (data.salesTrends ?? []).forEach((trendRaw: unknown) => {
          const trend = trendRaw as Record<string, unknown>;
          const month = String(trend.month ?? 'N/A');
          const monthlySales = Number(trend.monthlySales ?? 0);
          responseText += `${month}: ₹${monthlySales.toFixed(2)}, `;
        });
        responseText += '\n';
        responseText += '- Top Products: ';
        (data.topProducts ?? []).forEach((productRaw: unknown) => {
          const product = productRaw as Record<string, unknown>;
          const pname = String(product.product_name ?? 'N/A');
          const totalSold = Number(product.totalSold ?? 0);
          const revenue = Number(product.revenue ?? 0);
          responseText += `${pname} (Sold: ${totalSold}, Revenue: ₹${revenue.toFixed(2)}), `;
        });
        responseText += '\n';
      } else {
        responseText = `Could not interpret ${type} data.`;
      }

    } catch (error) {
      console.error(`Error fetching ${type} data:`, error);
      responseText = `Failed to retrieve ${type} data. Please try again later.`;
    }
    return responseText;
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-md p-4">
      <div className="flex-1 overflow-y-auto mb-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-2 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}
          >
            <span
              className={`inline-block p-2 rounded-lg ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}
            >
              {msg.text}
            </span>
          </div>
        ))}
        {loading && (
          <div className="text-center text-gray-500">
            <span className="inline-block p-2 rounded-lg bg-gray-200 text-gray-800 animate-pulse">
              Thinking...
            </span>
          </div>
        )}
      </div>
      <div className="flex">
        <input
          type="text"
          className="flex-1 border rounded-lg p-2 mr-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleSendMessage();
            }
          }}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button
          onClick={handleSendMessage}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
