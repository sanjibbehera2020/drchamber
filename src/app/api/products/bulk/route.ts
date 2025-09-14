import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';

export const dynamic = "force-static";

export async function POST(req: NextRequest) {
  try {
    const productsToInsert = await req.json();

    if (!Array.isArray(productsToInsert) || productsToInsert.length === 0) {
      return NextResponse.json({ success: false, error: 'No products provided for bulk upload' }, { status: 400 });
    }

    const insertPromises = productsToInsert.map(product => {
      const { name, sku, quantity, price, expiration_date, lot_no } = product;
      return db.query('INSERT INTO products (name, sku, quantity, price, expiration_date, lot_no) VALUES (?, ?, ?, ?, ?, ?)', [name, sku, quantity, price, expiration_date, lot_no]);
    });

    const results = await Promise.all(insertPromises);
    const successfulInserts = results.filter(r => (r[0] as ResultSetHeader).affectedRows > 0).length;

    if (successfulInserts > 0) {
      return NextResponse.json({ success: true, count: successfulInserts, message: `${successfulInserts} products uploaded successfully` });
    } else {
      return NextResponse.json({ success: false, error: 'No products were uploaded' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
