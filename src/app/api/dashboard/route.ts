import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import { RowDataPacket } from 'mysql2/promise';

export const dynamic = "force-static";

export async function GET() {
  try {
    // Total Products
    const [productsCountResult] = await db.query('SELECT COUNT(*) AS totalProducts FROM products');
    console.log('Products Count Result:', productsCountResult);
    const totalProducts = (productsCountResult as RowDataPacket[])[0].totalProducts;

    // Total Invoices and Total Revenue
    const [invoicesStatsResult] = await db.query('SELECT COUNT(*) AS totalInvoices, SUM(total) AS totalRevenue FROM invoices');
    console.log('Invoices Stats Result:', invoicesStatsResult);
    const { totalInvoices, totalRevenue } = (invoicesStatsResult as RowDataPacket[])[0];

    // Total Patients
    const [patientsCountResult] = await db.query('SELECT COUNT(*) AS totalPatients FROM patients');
    console.log('Patients Count Result:', patientsCountResult);
    const totalPatients = (patientsCountResult as RowDataPacket[])[0].totalPatients;

    // Low Stock Items (assuming quantity < 20 is low stock)
    const [lowStockResult] = await db.query('SELECT COUNT(*) AS lowStockItems FROM products WHERE quantity < 20');
    console.log('Low Stock Result:', lowStockResult);
    const lowStockItems = (lowStockResult as RowDataPacket[])[0].lowStockItems;

    // Pending Invoices (assuming a status column exists and 'Pending' is a valid status)
    const [pendingInvoicesResult] = await db.query('SELECT COUNT(*) AS pendingInvoices FROM invoices WHERE status = ?', ['Pending']);
    console.log('Pending Invoices Result:', pendingInvoicesResult);
    const pendingInvoices = (pendingInvoicesResult as RowDataPacket[])[0].pendingInvoices;

    return NextResponse.json({
      totalProducts,
      totalInvoices,
      totalRevenue: parseFloat(totalRevenue as any) || 0, // Ensure totalRevenue is a number
      totalPatients,
      lowStockItems,
      pendingInvoices,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
