from flask import Blueprint, request, jsonify
from models import get_db_connection

orders_bp = Blueprint('orders', __name__)

@orders_bp.route('', methods=['POST'])
def place_order():
    data = request.json
    user_id = data.get('user_id')
    items = data.get('items') # List format: [{product_id, quantity, price}]
    total_amount = data.get('total_amount')

    if not user_id or not items or total_amount is None:
        return jsonify({'error': 'Missing structured order data'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO orders (user_id, total_amount, status) VALUES (%s, %s, %s)",
                       (user_id, total_amount, 'Placed'))
        order_id = cursor.lastrowid
        
        for item in items:
            cursor.execute("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s, %s, %s, %s)",
                           (order_id, item['product_id'], item['quantity'], item['price']))
        
        conn.commit()
        return jsonify({'message': 'Order placed successfully', 'order_id': order_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@orders_bp.route('/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM orders WHERE user_id = %s ORDER BY created_at DESC", (user_id,))
        orders = cursor.fetchall()
        
        for order in orders:
            cursor.execute("""
                SELECT oi.quantity, oi.price, p.name, p.image_url 
                FROM order_items oi 
                JOIN products p ON oi.product_id = p.id 
                WHERE oi.order_id = %s
            """, (order['id'],))
            order['items'] = cursor.fetchall()
            
        return jsonify(orders), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()
