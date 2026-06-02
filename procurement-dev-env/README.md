# 🚀 Procurement & Warehouse - Isolated Dev Environment

**Zero-setup, fully isolated development environment for frontend developers.**

Everything you need:
- ✅ PostgreSQL database (pre-seeded)
- ✅ Express.js API with all endpoints
- ✅ Sample data (3 orders, quotations, suppliers)
- ✅ Runs independently (doesn't touch main codebase)

---

## ⚡ Quick Start (1 Command)

```bash
# From this directory
docker compose up

# That's it! Everything starts automatically
```

**Output** should show:
```
postgres-1  | database system is ready to accept connections
api-1       | ✅ Procurement API running on http://localhost:3001
api-1       | 📊 Database: procurement_dev
```

---

## 📍 Access Points

| Service | URL | Purpose |
|---|---|---|
| **API** | `http://localhost:3001` | REST endpoints |
| **Database** | `localhost:5433` | PostgreSQL (port 5433 to avoid conflicts) |
| **Health Check** | `http://localhost:3001/health` | API status |

---

## 📚 Example API Calls

### Get all purchase orders
```bash
curl http://localhost:3001/procurement/orders
```

### Create new purchase order
```bash
curl -X POST http://localhost:3001/procurement/orders \
  -H "Content-Type: application/json" \
  -d '{
    "departamento_id": 1,
    "data_entrega_esperada": "2026-06-20",
    "observacoes": "Teste",
    "items": [
      {
        "codigo_item": "TEST-001",
        "descricao": "Produto Teste",
        "quantidade": 10,
        "preco_unitario": 100.00,
        "iva_aplicado": true,
        "iva_percentagem": 16
      }
    ]
  }'
```

### Get order with items & quotations
```bash
curl http://localhost:3001/procurement/orders/1
```

### List quotations for order
```bash
curl http://localhost:3001/procurement/orders/1/quotations
```

### Get warehouse items
```bash
curl http://localhost:3001/warehouse/items
```

---

## 🛑 Stop the Environment

```bash
# Press Ctrl+C in terminal, or:
docker compose down

# Stop + remove data (clean start next time)
docker compose down -v
```

---

## 📊 Database Access (Direct SQL)

If you need direct database access:

```bash
# Access PostgreSQL directly
docker exec -it procurement-postgres psql -U procurement_user -d procurement_dev

# Inside psql
SELECT * FROM purchase_order;
SELECT * FROM procurement_quotation;
SELECT * FROM warehouse_item;
```

---

## 🔍 Troubleshooting

| Issue | Solution |
|---|---|
| `Cannot connect to localhost:3001` | Wait 30 seconds for containers to start; check `docker compose logs api` |
| `Port already in use` | Change ports in docker-compose.yml (5433→5434, 3001→3002) |
| `Database connection refused` | Check `docker compose logs postgres` for errors |
| `API keeps restarting` | Check `docker compose logs api` for Node errors |
| `Want fresh database` | Run `docker compose down -v` then `docker compose up` |

---

## 🎨 Frontend Integration

All endpoints documented in `../frontend-smartbp.md`

**Example** (React/Vue/etc):
```javascript
// Get orders
const response = await fetch('http://localhost:3001/procurement/orders');
const orders = await response.json();

// Create order
const newOrder = await fetch('http://localhost:3001/procurement/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    departamento_id: 1,
    data_entrega_esperada: '2026-06-20',
    items: [...]
  })
});
```

---

## 📋 What's Inside

### Database Tables (Pre-created)
- `supplier` - Fornecedores (5 samples)
- `purchase_order` - Órdenes de compra (3 samples in different states)
- `purchase_order_item` - Items das órdenes
- `procurement_quotation` - Cotações (3 samples)
- `procurement_quotation_item` - Items das cotações
- `warehouse_item` - Artigos (8 samples)
- `warehouse_transaction` - Histórico
- `warehouse_alert` - Alertas (2 samples)

### Sample Data
- 5 Suppliers (fornecedores)
- 3 Purchase Orders (different states: draft, awaiting quotations, approved)
- 3 Quotations per order
- 8 Warehouse items
- Stock alerts for testing

### API Endpoints (Working)
✅ All CRUD operations for orders, quotations, warehouse  
✅ All approval endpoints  
✅ File upload support for quotations (ready for PDF)  
✅ Warehouse transaction recording  

---

## 🔧 Modify Setup

### Change Database Port
Edit `docker-compose.yml`:
```yaml
postgres:
  ports:
    - "5434:5432"  # Changed from 5433
```

### Change API Port
Edit `docker-compose.yml`:
```yaml
api:
  ports:
    - "3002:3001"  # Changed from 3001
```

### Add More Sample Data
Edit `seed-data.sql` then:
```bash
docker compose down -v
docker compose up  # Recreates with new data
```

### Modify API Endpoints
Edit `server/index.js` then save. API auto-reloads (via nodemon).

---

## 📝 Important Notes

- **Isolated**: Completely separate from main codebase
- **No conflicts**: Uses different ports (3001, 5433)
- **Auto-reload**: Changes to `server/index.js` reload automatically
- **Data persists**: Delete containers with `docker compose down -v` to reset
- **Simple**: No authentication, no advanced features - just pure data

---

## 🎯 Next Steps

1. ✅ Start environment: `docker compose up`
2. ✅ Verify API: `curl http://localhost:3001/health`
3. ✅ Run smoke test: `npm run smoke`
4. ✅ Browse sample data: `curl http://localhost:3001/procurement/orders`
5. ✅ Start building frontend UI
6. ✅ Use endpoints from `../frontend-smartbp.md`

**Status**: 🟢 READY FOR FRONTEND DEVELOPMENT

---

**Created**: 2026-06-01  
**Purpose**: Isolated frontend development environment  
**Maintenance**: None needed - self-contained
