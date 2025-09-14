import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import type { RowDataPacket } from 'mysql2';
import { ResultSetHeader } from 'mysql2';

export const dynamic = "force-static";

export async function GET() {
  try {
    const [invoicesRows] = await db.query<RowDataPacket[]>('SELECT id, patient_id, date, total, status, invoice_id_string FROM invoices');
    const invoices = invoicesRows as any[]; // Type assertion for easier manipulation

    if (invoices.length === 0) {
      return NextResponse.json([]);
    }

    // Fetch all invoice items in one go
    const invoiceIds = invoices.map(invoice => invoice.id);
    const [itemsRows] = await db.query<RowDataPacket[]>(
      `SELECT
         ii.id, ii.invoice_id, ii.product_id, ii.doctor_id, ii.item_name, ii.quantity, ii.price, ii.item_type,
         p.name AS product_name, d.name AS doctor_name
       FROM invoice_items ii
       LEFT JOIN products p ON ii.product_id = p.id
       LEFT JOIN doctors d ON ii.doctor_id = d.id
       WHERE ii.invoice_id IN (?)`,
      [invoiceIds]
    );
    const items = itemsRows as any[];

    // Map items to their respective invoices
    const invoicesWithItems = invoices.map(invoice => ({
      ...invoice,
      items: items.filter(item => item.invoice_id === invoice.id)
    }));

    return NextResponse.json(invoicesWithItems);
  } catch (error) {
    console.error("Error fetching invoices with items:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient_id, date, status, invoice_id_string, items } = body; // total will now be calculated from items

    if (!patient_id || !date || !invoice_id_string || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Patient ID, date, Invoice ID, and at least one item are required' }, { status: 400 });
    }

    // Calculate total from items
    let calculatedTotal = 0;
    for (const item of items) {
      calculatedTotal += (item.quantity * item.price);
    }

    const [insertResult] = await db.query(
      'INSERT INTO invoices (patient_id, date, total, status, invoice_id_string) VALUES (?, ?, ?, ?, ?)',
      [patient_id, date, calculatedTotal, status ?? 'Pending', invoice_id_string]
    );
    const result = insertResult as ResultSetHeader;
    const invoiceId = result.insertId;

    // Insert invoice items
    const itemPromises = items.map((item: any) =>
      db.query(
        'INSERT INTO invoice_items (invoice_id, product_id, doctor_id, item_name, quantity, price, item_type) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [invoiceId, item.product_id || null, item.doctor_id || null, item.item_name, item.quantity, item.price, item.item_type]
      )
    );
    await Promise.all(itemPromises);

    const [newInvoiceRows] = await db.query('SELECT * FROM invoices WHERE id = ?', [invoiceId]);
    const newInvoice = (newInvoiceRows as RowDataPacket[])[0];

    // Fetch and attach items to the new invoice object for the response
    const [newItemsRows] = await db.query<RowDataPacket[]>(
      `SELECT
         ii.id, ii.invoice_id, ii.product_id, ii.doctor_id, ii.item_name, ii.quantity, ii.price, ii.item_type,
         p.name AS product_name, d.name AS doctor_name
       FROM invoice_items ii
       LEFT JOIN products p ON ii.product_id = p.id
       LEFT JOIN doctors d ON ii.doctor_id = d.id
       WHERE ii.invoice_id = ?`,
      [invoiceId]
    );

    return NextResponse.json({ success: true, invoice: { ...newInvoice, items: newItemsRows } });
  } catch (error) {
    console.error("Error creating invoice with items:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Invoice ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const { patient_id, date, status, invoice_id_string, items } = body; // total will be recalculated

    if (!patient_id || !date || !invoice_id_string || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Patient ID, date, Invoice ID, and at least one item are required' }, { status: 400 });
    }

    // Calculate total from items
    let calculatedTotal = 0;
    for (const item of items) {
      calculatedTotal += (item.quantity * item.price);
    }

    // Update main invoice
    await db.query(
      'UPDATE invoices SET patient_id = ?, date = ?, total = ?, status = ?, invoice_id_string = ? WHERE id = ?',
      [patient_id, date, calculatedTotal, status ?? 'Pending', invoice_id_string, id]
    );

    // Delete existing invoice items
    await db.query('DELETE FROM invoice_items WHERE invoice_id = ?', [id]);

    // Insert new invoice items
    const itemPromises = items.map((item: any) =>
      db.query(
        'INSERT INTO invoice_items (invoice_id, product_id, doctor_id, item_name, quantity, price, item_type) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, item.product_id || null, item.doctor_id || null, item.item_name, item.quantity, item.price, item.item_type]
      )
    );
    await Promise.all(itemPromises);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating invoice with items:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Invoice ID is required' }, { status: 400 });
    }
    await db.query('DELETE FROM invoices WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting invoice:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
