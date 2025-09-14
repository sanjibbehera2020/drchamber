import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: 'localhost',
  user: 'root', // change if needed
  password: 'sujit1973', // set your MySQL root password
  database: 'drchamber',
});
