import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/db';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export const dynamic = "force-static";

export async function GET() {
  const [rows] = await db.query('SELECT * FROM patients');
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, dob, address, date_of_entry } = body;
    // Insert only fields that exist in the table. dob is now optional.
    const [insertResult] = await db.query('INSERT INTO patients (name, dob, email, phone, address, date_of_entry) VALUES (?, ?, ?, ?, ?, ?)', [name, dob || null, email, phone, address || null, date_of_entry || null]);
    const result = insertResult as ResultSetHeader;
    const [newPatientRows] = await db.query('SELECT * FROM patients WHERE id = ?', [result.insertId]);
    const newPatient = (newPatientRows as RowDataPacket[])[0];
    return NextResponse.json({ success: true, patient: newPatient });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Patient ID is required' }, { status: 400 });
    }
    await db.query('DELETE FROM patients WHERE id = ?', [id]);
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
      return NextResponse.json({ success: false, error: 'Patient ID is required' }, { status: 400 });
    }
    const body = await req.json();
    const { name, email, phone, dob, address, date_of_entry } = body;

    // Validate required fields (optional, but good practice)
    if (!name || !email || !phone) {
      return NextResponse.json({ success: false, error: 'Name, email, and phone are required' }, { status: 400 });
    }

    await db.query('UPDATE patients SET name = ?, dob = ?, email = ?, phone = ?, address = ?, date_of_entry = ? WHERE id = ?', [name, dob || null, email, phone, address || null, date_of_entry || null, id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
