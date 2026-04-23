from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from models import get_db_connection

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'user')

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    hashed_pw = generate_password_hash(password)
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("INSERT INTO users (username, password, role) VALUES (%s, %s, %s)", 
                       (username, hashed_pw, role))
        conn.commit()
    except Exception as e:
        return jsonify({'error': 'Username already exists or DB failure'}), 400
    finally:
        cursor.close()
        conn.close()

    return jsonify({'message': 'User registered successfully'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE username = %s", (username,))
        user = cursor.fetchone()
    finally:
        cursor.close()
        conn.close()

    if user:
        # Check standard hashed password, but also allow plain text for the hardcoded database admin
        is_valid_pw = False
        if user['password'].startswith('scrypt:') or user['password'].startswith('pbkdf2:'):
            is_valid_pw = check_password_hash(user['password'], password)
        else:
            is_valid_pw = (user['password'] == password)

        if is_valid_pw:
            return jsonify({
                'message': 'Login successful',
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'role': user['role']
                }
            }), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401
