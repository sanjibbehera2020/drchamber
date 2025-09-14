import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import type { RowDataPacket } from 'mysql2';

export const dynamic = "force-static";

export async function GET() {
  try {
    // Total Revenue (from invoices where status is 'Paid')
    const [revenueRows] = await db.query('SELECT SUM(total) as totalRevenue FROM invoices WHERE status = \'Paid\'');
    const totalRevenue = (revenueRows as RowDataPacket[])[0].totalRevenue || 0;

    // Total Invoices
    const [invoiceRows] = await db.query('SELECT COUNT(*) as totalInvoices FROM invoices');
    const totalInvoices = (invoiceRows as RowDataPacket[])[0].totalInvoices || 0;

    // Total Patients
    const [patientRows] = await db.query('SELECT COUNT(*) as totalPatients FROM patients');
    const totalPatients = (patientRows as RowDataPacket[])[0].totalPatients || 0;

    // Low Stock Alerts (products with quantity < 10)
    const [lowStockRows] = await db.query('SELECT COUNT(*) as lowStockItems FROM products WHERE quantity < 10');
    const lowStockItems = (lowStockRows as RowDataPacket[])[0].lowStockItems || 0;

    // Monthly Sales Trend (example: last 6 months)
    const [salesTrendRows] = await db.query(
      `SELECT
        DATE_FORMAT(date, '%Y-%m') as month,
        SUM(total) as monthlySales
      FROM invoices
      WHERE status = 'Paid'
      GROUP BY month
      ORDER BY month DESC
      LIMIT 6`
    );
    const salesTrends = (salesTrendRows as RowDataPacket[]).reverse().map(trend => ({
      ...trend,
      monthlySales: parseFloat(trend.monthlySales || '0'),
    }));

    // Top Products (based on quantity sold)
    const [topProductsRows] = await db.query(
      `SELECT
        pt.product_name,
        SUM(pt.quantity) as totalSold,
        SUM(pt.quantity * p.price) as revenue
      FROM product_transaction pt
      JOIN products p ON pt.product_id = p.id
      WHERE pt.product_type = 'out'
      GROUP BY pt.product_name
      ORDER BY totalSold DESC
      LIMIT 3`
    );
    const topProducts = (topProductsRows as RowDataPacket[]).map(product => ({
      ...product,
      revenue: parseFloat(product.revenue || '0'),
    }));

    return NextResponse.json({
      totalRevenue: parseFloat(totalRevenue).toFixed(2),
      totalInvoices,
      totalPatients,
      lowStockItems,
      salesTrends,
      topProducts,
    });
  } catch (error) {
    console.error("Failed to fetch report data:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
