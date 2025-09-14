import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export const dynamic = "force-static";

export async function GET() {
  try {
    const [rows] = await db.query('SELECT * FROM product_transaction');
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { product_id, product_name, product_type, quantity, notes, date } = body;

    if (!product_id || !product_name || !product_type || !quantity || !date) {
      return NextResponse.json({ success: false, error: 'Product ID, product name, product type, quantity, and date are required' }, { status: 400 });
    }

    const [insertResult] = await db.query('INSERT INTO product_transaction (product_id, product_name, product_type, quantity, notes, date) VALUES (?, ?, ?, ?, ?, ?)', [product_id, product_name, product_type, quantity, notes, date]);
    const result = insertResult as ResultSetHeader;
    const [newTxRows] = await db.query('SELECT * FROM product_transaction WHERE id = ?', [result.insertId]);
    const newTransaction = (newTxRows as RowDataPacket[])[0];
    return NextResponse.json({ success: true, transaction: newTransaction });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Transaction ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const { product_id, product_name, product_type, quantity, notes, date } = body;

    const fieldsToUpdate: string[] = [];
    const values: (string | number)[] = [];

    if (product_id !== undefined) {
      fieldsToUpdate.push('product_id = ?');
      values.push(product_id);
    }
    if (product_name !== undefined) {
      fieldsToUpdate.push('product_name = ?');
      values.push(product_name);
    }
    if (product_type !== undefined) {
      fieldsToUpdate.push('product_type = ?');
      values.push(product_type);
    }
    if (quantity !== undefined) {
      fieldsToUpdate.push('quantity = ?');
      values.push(quantity);
    }
    if (notes !== undefined) {
      fieldsToUpdate.push('notes = ?');
      values.push(notes);
    }
    if (date !== undefined) {
      fieldsToUpdate.push('date = ?');
      values.push(date);
    }

    if (fieldsToUpdate.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields provided for update' }, { status: 400 });
    }

    await db.query(`UPDATE product_transaction SET ${fieldsToUpdate.join(', ')} WHERE id = ?`, [...values, id]);
    const [updatedTxRows] = await db.query('SELECT * FROM product_transaction WHERE id = ?', [id]);
    const updatedTransaction = (updatedTxRows as RowDataPacket[])[0];
    return NextResponse.json({ success: true, transaction: updatedTransaction });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Transaction ID is required' }, { status: 400 });
    }
    await db.query('DELETE FROM product_transaction WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
