import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';

export const dynamic = "force-static";

export async function GET() {
  const [rows] = await db.query('SELECT * FROM products');
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, sku, quantity, price, expiration_date, lot_no } = body;
    // Insert only fields that exist in the table
    const [insertResult] = await db.query('INSERT INTO products (name, sku, quantity, price, expiration_date, lot_no) VALUES (?, ?, ?, ?, ?, ?)', [name, sku, quantity, price, expiration_date, lot_no]);
    const result = insertResult as ResultSetHeader;
    const [productRows] = await db.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    const rows = productRows as RowDataPacket[];
    return NextResponse.json({ success: true, product: rows[0] });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }
    const body = await req.json();
    const { name, sku, quantity, price, expiration_date, lot_no } = body;

    const fieldsToUpdate: string[] = [];
    const values: (string | number)[] = [];

    if (name !== undefined) {
      fieldsToUpdate.push('name = ?');
      values.push(name);
    }
    if (sku !== undefined) {
      fieldsToUpdate.push('sku = ?');
      values.push(sku);
    }
    if (quantity !== undefined) {
      fieldsToUpdate.push('quantity = ?');
      values.push(quantity);
    }
    if (price !== undefined) {
      fieldsToUpdate.push('price = ?');
      values.push(price);
    }
    if (expiration_date !== undefined) {
      fieldsToUpdate.push('expiration_date = ?');
      values.push(expiration_date);
    }
    if (lot_no !== undefined) {
      fieldsToUpdate.push('lot_no = ?');
      values.push(lot_no);
    }

    if (fieldsToUpdate.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields provided for update' }, { status: 400 });
    }

    values.push(id);

    await db.query(`UPDATE products SET ${fieldsToUpdate.join(', ')} WHERE id = ?`, values);
    const [updatedProductRows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    const updatedProduct = (updatedProductRows as RowDataPacket[])[0];
    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
