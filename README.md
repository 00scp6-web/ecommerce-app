# Fully Configured E-Commerce Production Application

An error-free, internship-ready e-commerce architecture mapped across cleanly-written frontend & backend stacks.

### Setup Process Pipeline

#### Database Requirements:
1. Active MySQL instance running gracefully
2. Insert Schema mapping file globally
   ```bash
   mysql -u root -p < database/schema.sql
   ```
*(Creates `ecommerce_db` natively. Will securely load `admin` identifier matched tightly with `admin123`)*

#### Server Architecture Resolution (Backend):
1. Navigate directly to backend root mapping path.
2. Form virtual python scope environment logic constraint:
   ```bash
   python -m venv venv
   source venv/bin/activate  # (venv\Scripts\activate explicitly for Windows mapping)
   ```
3. Sync dependency graphs strictly:
   ```bash
   pip install -r requirements.txt
   ```
4. Verivy root access in `config.py` overrides (if custom instance runs over diff configurations).
5. Launch app listener context node logic:
   ```bash
   python app.py
   ```
*(Defaults securely attached across **PORT `5000`**)*

#### Client Display Access Configuration (Frontend):
1. Navigate manually over to `frontend` mapped directory scope.
2. Form locally mapped basic resolver listener:
   ```bash
   python -m http.server 8000
   ```
3. Load natively inside Browser Engine: -> `http://localhost:8000`.
