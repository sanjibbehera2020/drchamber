import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export const dynamic = "force-static";

export async function GET() {
  const [rows] = await db.query('SELECT * FROM doctors');
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, speciality, charges, email, phone } = body;
    const [insertResult] = await db.query('INSERT INTO doctors (name, speciality, charges, email, phone) VALUES (?, ?, ?, ?, ?)', [name, speciality, charges || null, email, phone]);
    const result = insertResult as ResultSetHeader;
    const [newDoctorRows] = await db.query('SELECT * FROM doctors WHERE id = ?', [result.insertId]);
    const newDoctor = (newDoctorRows as RowDataPacket[])[0];
    return NextResponse.json({ success: true, doctor: newDoctor });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Doctor ID is required' }, { status: 400 });
    }
    await db.query('DELETE FROM doctors WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Doctor ID is required' }, { status: 400 });
    }
    const body = await req.json();
    const { name, speciality, charges, email, phone } = body;

    if (!name || !email || !phone) {
      return NextResponse.json({ success: false, error: 'Name, email, and phone are required' }, { status: 400 });
    }

    await db.query('UPDATE doctors SET name = ?, speciality = ?, charges = ?, email = ?, phone = ? WHERE id = ?', [name, speciality, charges || null, email, phone, id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
