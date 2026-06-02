# 🎯 Procurement Frontend Development - Quick Start

**Standalone project for Procurement & Warehouse frontend development**

---

## ⚡ Start in 3 Commands

```bash
# 1. Enter the project
cd ~/Projects/procurement-frontend-dev

# 2. Start the dev environment
cd procurement-dev-env && docker compose up

# 3. In another terminal, start your frontend
# (React, Vue, Angular, etc)
# API available at: http://localhost:3001
```

---

## 📚 Documentation

| File | Purpose |
|---|---|
| `frontend-smartbp.md` | **Complete API specification** + UI mockups |
| `PROCUREMENT_SETUP_PT.md` | Database schema + SQL details |
| `procurement-dev-env/README.md` | API server setup details |

---

## 🎨 Frontend Setup Examples

### React
```bash
npx create-react-app procurement-ui
cd procurement-ui
npm start
# Navigate to http://localhost:3000
# Fetch from http://localhost:3001 (dev API)
```

### Vue
```bash
npm create vite@latest procurement-ui -- --template vue
cd procurement-ui
npm install
npm run dev
```

### Plain HTML/JS
```bash
mkdir procurement-ui
cd procurement-ui
# Create your HTML/JS files
# Fetch from http://localhost:3001
```

---

## 📍 Services Running

| Service | URL | Port |
|---|---|---|
| **API Server** | http://localhost:3001 | 3001 |
| **PostgreSQL** | localhost | 5433 |
| **Your Frontend** | http://localhost:3000 (example) | varies |

---

## ✅ Verify Setup Works

```bash
# Check API is running
curl http://localhost:3001/health

# Run automated API smoke checks
cd procurement-dev-env
npm run smoke

# Get sample data
curl http://localhost:3001/procurement/orders

# Should return JSON with orders
```

---

## 🛑 Stop Everything

```bash
# In procurement-dev-env terminal
ctrl+C

# Stop containers completely
cd procurement-dev-env
docker compose down

# Full reset (removes data)
docker compose down -v
```

---

## 📋 What You Have

✅ **Pre-seeded Database**
- 5 suppliers (fornecedores)
- 3 purchase orders (different states)
- 3 quotations per order
- 8 warehouse items
- Sample alerts & transactions

✅ **Working API with Endpoints**
- `GET/POST /procurement/orders`
- `GET/POST /procurement/orders/:id/quotations`
- `GET/POST /warehouse/items`
- `GET /warehouse/alerts`
- All approval endpoints
- Mixed-vendor selection support

✅ **Complete Documentation**
- UI mockups for all 5 screens
- API endpoint specs
- Validation rules
- Access control matrix

---

## 🚀 Ready to Code!

Frontend developers can start immediately:
1. ✅ API running + sample data loaded
2. ✅ No configuration needed
3. ✅ Complete UI specs in `frontend-smartbp.md`
4. ✅ All endpoints documented

**Focus purely on frontend implementation** 🎨

---

## 📞 Need Help?

- **API endpoints**: See `frontend-smartbp.md` section 5
- **Database issues**: See `PROCUREMENT_SETUP_PT.md`
- **Container issues**: See `procurement-dev-env/README.md`

---

**Project Location**: `~/Projects/procurement-frontend-dev`  
**Status**: 🟢 Ready for development  
**Created**: 2026-06-01
