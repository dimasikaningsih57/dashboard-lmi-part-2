"""
Buat akun admin baru atau ganti password akun yang sudah ada.
Jalankan dari folder dashboard-dod:  python buat_admin.py
"""
from getpass import getpass
from werkzeug.security import generate_password_hash
from database.db_config import get_connection


def main():
    username = input('Username: ').strip().lower()
    if not username:
        print('Username tidak boleh kosong.')
        return
    nama = input('Nama (tampil di riwayat): ').strip() or username
    password = getpass('Password (tidak tampil saat diketik): ')
    if len(password) < 8:
        print('Password minimal 8 karakter.')
        return
    if password != getpass('Ulangi password: '):
        print('Password tidak sama.')
        return

    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO admin_users (username, nama, password_hash) VALUES (%s, %s, %s) '
            'ON DUPLICATE KEY UPDATE nama = VALUES(nama), password_hash = VALUES(password_hash), aktif = 1',
            (username, nama, generate_password_hash(password))
        )
        conn.commit()
        cursor.close()
        print(f'Akun "{username}" siap dipakai.')
    finally:
        conn.close()


if __name__ == '__main__':
    main()