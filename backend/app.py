from flask import Flask
from flask_cors import CORS
from routes.auth import auth_bp
from routes.products import products_bp
from routes.orders import orders_bp

app = Flask(__name__)

# Load configurations
app.config.from_object('config.Config')

# Add broad CORS support
CORS(app)

# Register endpoint blueprints
app.register_blueprint(auth_bp, url_prefix='/api')
app.register_blueprint(products_bp, url_prefix='/api/products')
app.register_blueprint(orders_bp, url_prefix='/api/orders')

if __name__ == '__main__':
    # Initialize robust running setup
    app.run(debug=True, port=5000)
