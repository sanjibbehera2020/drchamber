import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export const dynamic = "force-static";

export async function GET() {
  try {
    const [rows] = await db.query('SELECT * FROM product_transaction');
    const normalized = (rows as RowDataPacket[]).map(r => {
      const rec = r as unknown as Record<string, unknown>;
      return {
        id: String(rec.id ?? ''),
        product_id: String(rec.product_id ?? ''),
        product_name: String(rec.product_name ?? ''),
        product_type: String(rec.product_type ?? 'in') as 'in' | 'out',
        quantity: Number(rec.quantity ?? 0),
        notes: String(rec.notes ?? ''),
        date: String(rec.date ?? ''),
      };
    });
    return NextResponse.json(normalized);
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
    const r = (newTxRows as RowDataPacket[])[0];
    const recNew = r as unknown as Record<string, unknown>;
    const newTransaction = {
      id: String(recNew.id ?? ''),
      product_id: String(recNew.product_id ?? ''),
      product_name: String(recNew.product_name ?? ''),
      product_type: String(recNew.product_type ?? 'in') as 'in' | 'out',
      quantity: Number(recNew.quantity ?? 0),
      notes: String(recNew.notes ?? ''),
      date: String(recNew.date ?? ''),
    };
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
    const r = (updatedTxRows as RowDataPacket[])[0];
    const recUpd = r as unknown as Record<string, unknown>;
    const updatedTransaction = {
      id: String(recUpd.id ?? ''),
      product_id: String(recUpd.product_id ?? ''),
      product_name: String(recUpd.product_name ?? ''),
      product_type: String(recUpd.product_type ?? 'in') as 'in' | 'out',
      quantity: Number(recUpd.quantity ?? 0),
      notes: String(recUpd.notes ?? ''),
      date: String(recUpd.date ?? ''),
    };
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
