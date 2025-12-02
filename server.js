import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// In-memory data stores
const databases = new Map();
const schemas = new Map();
const tables = new Map();
const columns = new Map();
const dataSources = new Map();
const lineage = new Map();
const glossary = new Map();
const tags = new Map();
const owners = new Map();
const classifications = new Map();
const dataQualityRules = new Map();
const queries = new Map();
const users = new Map();
const teams = new Map();

// Helper functions
const timestamp = () => new Date().toISOString();

const createAuditInfo = (user = 'system') => ({
  createdAt: timestamp(),
  createdBy: user,
  updatedAt: timestamp(),
  updatedBy: user
});

// ============================================
// DATA SOURCE MANAGEMENT
// ============================================

app.post('/api/v1/datasources', (req, res) => {
  const id = uuidv4();
  const dataSource = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    status: 'active'
  };
  dataSources.set(id, dataSource);
  res.status(201).json(dataSource);
});

app.get('/api/v1/datasources', (req, res) => {
  const { type, status, search } = req.query;
  let results = Array.from(dataSources.values());

  if (type) results = results.filter(ds => ds.type === type);
  if (status) results = results.filter(ds => ds.status === status);
  if (search) {
    results = results.filter(ds =>
      ds.name?.toLowerCase().includes(search.toLowerCase()) ||
      ds.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/datasources/:id', (req, res) => {
  const dataSource = dataSources.get(req.params.id);
  if (!dataSource) return res.status(404).json({ error: 'Data source not found' });
  res.json(dataSource);
});

app.put('/api/v1/datasources/:id', (req, res) => {
  const dataSource = dataSources.get(req.params.id);
  if (!dataSource) return res.status(404).json({ error: 'Data source not found' });

  const updated = {
    ...dataSource,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  dataSources.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/datasources/:id', (req, res) => {
  if (!dataSources.has(req.params.id)) {
    return res.status(404).json({ error: 'Data source not found' });
  }
  dataSources.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// DATABASE MANAGEMENT
// ============================================

app.post('/api/v1/databases', (req, res) => {
  const id = uuidv4();
  const database = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  databases.set(id, database);
  res.status(201).json(database);
});

app.get('/api/v1/databases', (req, res) => {
  const { dataSourceId, search } = req.query;
  let results = Array.from(databases.values());

  if (dataSourceId) results = results.filter(db => db.dataSourceId === dataSourceId);
  if (search) {
    results = results.filter(db =>
      db.name?.toLowerCase().includes(search.toLowerCase()) ||
      db.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/databases/:id', (req, res) => {
  const database = databases.get(req.params.id);
  if (!database) return res.status(404).json({ error: 'Database not found' });
  res.json(database);
});

app.put('/api/v1/databases/:id', (req, res) => {
  const database = databases.get(req.params.id);
  if (!database) return res.status(404).json({ error: 'Database not found' });

  const updated = {
    ...database,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  databases.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/databases/:id', (req, res) => {
  if (!databases.has(req.params.id)) {
    return res.status(404).json({ error: 'Database not found' });
  }
  databases.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// SCHEMA MANAGEMENT
// ============================================

app.post('/api/v1/schemas', (req, res) => {
  const id = uuidv4();
  const schema = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  schemas.set(id, schema);
  res.status(201).json(schema);
});

app.get('/api/v1/schemas', (req, res) => {
  const { databaseId, search } = req.query;
  let results = Array.from(schemas.values());

  if (databaseId) results = results.filter(s => s.databaseId === databaseId);
  if (search) {
    results = results.filter(s =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/schemas/:id', (req, res) => {
  const schema = schemas.get(req.params.id);
  if (!schema) return res.status(404).json({ error: 'Schema not found' });
  res.json(schema);
});

app.put('/api/v1/schemas/:id', (req, res) => {
  const schema = schemas.get(req.params.id);
  if (!schema) return res.status(404).json({ error: 'Schema not found' });

  const updated = {
    ...schema,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  schemas.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/schemas/:id', (req, res) => {
  if (!schemas.has(req.params.id)) {
    return res.status(404).json({ error: 'Schema not found' });
  }
  schemas.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// TABLE MANAGEMENT
// ============================================

app.post('/api/v1/tables', (req, res) => {
  const id = uuidv4();
  const table = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    rowCount: req.body.rowCount || 0,
    sizeBytes: req.body.sizeBytes || 0
  };
  tables.set(id, table);
  res.status(201).json(table);
});

app.get('/api/v1/tables', (req, res) => {
  const { schemaId, databaseId, type, search, tags: tagFilter } = req.query;
  let results = Array.from(tables.values());

  if (schemaId) results = results.filter(t => t.schemaId === schemaId);
  if (databaseId) results = results.filter(t => t.databaseId === databaseId);
  if (type) results = results.filter(t => t.type === type);
  if (tagFilter) {
    const requestedTags = tagFilter.split(',');
    results = results.filter(t =>
      t.tags?.some(tag => requestedTags.includes(tag))
    );
  }
  if (search) {
    results = results.filter(t =>
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/tables/:id', (req, res) => {
  const table = tables.get(req.params.id);
  if (!table) return res.status(404).json({ error: 'Table not found' });

  // Include columns
  const tableColumns = Array.from(columns.values()).filter(c => c.tableId === req.params.id);

  res.json({
    ...table,
    columns: tableColumns
  });
});

app.put('/api/v1/tables/:id', (req, res) => {
  const table = tables.get(req.params.id);
  if (!table) return res.status(404).json({ error: 'Table not found' });

  const updated = {
    ...table,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  tables.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/tables/:id', (req, res) => {
  if (!tables.has(req.params.id)) {
    return res.status(404).json({ error: 'Table not found' });
  }
  tables.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// COLUMN MANAGEMENT
// ============================================

app.post('/api/v1/columns', (req, res) => {
  const id = uuidv4();
  const column = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  columns.set(id, column);
  res.status(201).json(column);
});

app.get('/api/v1/columns', (req, res) => {
  const { tableId, dataType, search } = req.query;
  let results = Array.from(columns.values());

  if (tableId) results = results.filter(c => c.tableId === tableId);
  if (dataType) results = results.filter(c => c.dataType === dataType);
  if (search) {
    results = results.filter(c =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/columns/:id', (req, res) => {
  const column = columns.get(req.params.id);
  if (!column) return res.status(404).json({ error: 'Column not found' });
  res.json(column);
});

app.put('/api/v1/columns/:id', (req, res) => {
  const column = columns.get(req.params.id);
  if (!column) return res.status(404).json({ error: 'Column not found' });

  const updated = {
    ...column,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  columns.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/columns/:id', (req, res) => {
  if (!columns.has(req.params.id)) {
    return res.status(404).json({ error: 'Column not found' });
  }
  columns.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// DATA LINEAGE
// ============================================

app.post('/api/v1/lineage', (req, res) => {
  const id = uuidv4();
  const lineageEntry = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  lineage.set(id, lineageEntry);
  res.status(201).json(lineageEntry);
});

app.get('/api/v1/lineage', (req, res) => {
  const { entityId, entityType, direction } = req.query;
  let results = Array.from(lineage.values());

  if (entityId && direction === 'upstream') {
    results = results.filter(l => l.targetId === entityId);
  } else if (entityId && direction === 'downstream') {
    results = results.filter(l => l.sourceId === entityId);
  } else if (entityId) {
    results = results.filter(l => l.sourceId === entityId || l.targetId === entityId);
  }

  if (entityType) {
    results = results.filter(l =>
      l.sourceType === entityType || l.targetType === entityType
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/lineage/:id', (req, res) => {
  const lineageEntry = lineage.get(req.params.id);
  if (!lineageEntry) return res.status(404).json({ error: 'Lineage entry not found' });
  res.json(lineageEntry);
});

app.delete('/api/v1/lineage/:id', (req, res) => {
  if (!lineage.has(req.params.id)) {
    return res.status(404).json({ error: 'Lineage entry not found' });
  }
  lineage.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// BUSINESS GLOSSARY
// ============================================

app.post('/api/v1/glossary', (req, res) => {
  const id = uuidv4();
  const term = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    status: req.body.status || 'draft'
  };
  glossary.set(id, term);
  res.status(201).json(term);
});

app.get('/api/v1/glossary', (req, res) => {
  const { category, status, search } = req.query;
  let results = Array.from(glossary.values());

  if (category) results = results.filter(g => g.category === category);
  if (status) results = results.filter(g => g.status === status);
  if (search) {
    results = results.filter(g =>
      g.name?.toLowerCase().includes(search.toLowerCase()) ||
      g.description?.toLowerCase().includes(search.toLowerCase()) ||
      g.definition?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/glossary/:id', (req, res) => {
  const term = glossary.get(req.params.id);
  if (!term) return res.status(404).json({ error: 'Glossary term not found' });
  res.json(term);
});

app.put('/api/v1/glossary/:id', (req, res) => {
  const term = glossary.get(req.params.id);
  if (!term) return res.status(404).json({ error: 'Glossary term not found' });

  const updated = {
    ...term,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  glossary.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/glossary/:id', (req, res) => {
  if (!glossary.has(req.params.id)) {
    return res.status(404).json({ error: 'Glossary term not found' });
  }
  glossary.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// TAGS & CLASSIFICATIONS
// ============================================

app.post('/api/v1/tags', (req, res) => {
  const id = uuidv4();
  const tag = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  tags.set(id, tag);
  res.status(201).json(tag);
});

app.get('/api/v1/tags', (req, res) => {
  const { category, search } = req.query;
  let results = Array.from(tags.values());

  if (category) results = results.filter(t => t.category === category);
  if (search) {
    results = results.filter(t =>
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/tags/:id', (req, res) => {
  const tag = tags.get(req.params.id);
  if (!tag) return res.status(404).json({ error: 'Tag not found' });
  res.json(tag);
});

app.delete('/api/v1/tags/:id', (req, res) => {
  if (!tags.has(req.params.id)) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  tags.delete(req.params.id);
  res.status(204).send();
});

app.post('/api/v1/classifications', (req, res) => {
  const id = uuidv4();
  const classification = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  classifications.set(id, classification);
  res.status(201).json(classification);
});

app.get('/api/v1/classifications', (req, res) => {
  const { level, search } = req.query;
  let results = Array.from(classifications.values());

  if (level) results = results.filter(c => c.level === level);
  if (search) {
    results = results.filter(c =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/classifications/:id', (req, res) => {
  const classification = classifications.get(req.params.id);
  if (!classification) return res.status(404).json({ error: 'Classification not found' });
  res.json(classification);
});

app.delete('/api/v1/classifications/:id', (req, res) => {
  if (!classifications.has(req.params.id)) {
    return res.status(404).json({ error: 'Classification not found' });
  }
  classifications.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// DATA QUALITY
// ============================================

app.post('/api/v1/data-quality/rules', (req, res) => {
  const id = uuidv4();
  const rule = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    status: req.body.status || 'active'
  };
  dataQualityRules.set(id, rule);
  res.status(201).json(rule);
});

app.get('/api/v1/data-quality/rules', (req, res) => {
  const { entityId, entityType, ruleType, status } = req.query;
  let results = Array.from(dataQualityRules.values());

  if (entityId) results = results.filter(r => r.entityId === entityId);
  if (entityType) results = results.filter(r => r.entityType === entityType);
  if (ruleType) results = results.filter(r => r.ruleType === ruleType);
  if (status) results = results.filter(r => r.status === status);

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/data-quality/rules/:id', (req, res) => {
  const rule = dataQualityRules.get(req.params.id);
  if (!rule) return res.status(404).json({ error: 'Data quality rule not found' });
  res.json(rule);
});

app.put('/api/v1/data-quality/rules/:id', (req, res) => {
  const rule = dataQualityRules.get(req.params.id);
  if (!rule) return res.status(404).json({ error: 'Data quality rule not found' });

  const updated = {
    ...rule,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  dataQualityRules.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/data-quality/rules/:id', (req, res) => {
  if (!dataQualityRules.has(req.params.id)) {
    return res.status(404).json({ error: 'Data quality rule not found' });
  }
  dataQualityRules.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// QUERY MANAGEMENT
// ============================================

app.post('/api/v1/queries', (req, res) => {
  const id = uuidv4();
  const query = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    executionCount: 0,
    lastExecutedAt: null
  };
  queries.set(id, query);
  res.status(201).json(query);
});

app.get('/api/v1/queries', (req, res) => {
  const { userId, databaseId, search } = req.query;
  let results = Array.from(queries.values());

  if (userId) results = results.filter(q => q.userId === userId);
  if (databaseId) results = results.filter(q => q.databaseId === databaseId);
  if (search) {
    results = results.filter(q =>
      q.name?.toLowerCase().includes(search.toLowerCase()) ||
      q.queryText?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/queries/:id', (req, res) => {
  const query = queries.get(req.params.id);
  if (!query) return res.status(404).json({ error: 'Query not found' });
  res.json(query);
});

app.put('/api/v1/queries/:id', (req, res) => {
  const query = queries.get(req.params.id);
  if (!query) return res.status(404).json({ error: 'Query not found' });

  const updated = {
    ...query,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  queries.set(req.params.id, updated);
  res.json(updated);
});

app.post('/api/v1/queries/:id/execute', (req, res) => {
  const query = queries.get(req.params.id);
  if (!query) return res.status(404).json({ error: 'Query not found' });

  const updated = {
    ...query,
    executionCount: (query.executionCount || 0) + 1,
    lastExecutedAt: timestamp()
  };
  queries.set(req.params.id, updated);

  res.json({
    queryId: req.params.id,
    status: 'executed',
    executedAt: timestamp(),
    message: 'Query execution logged'
  });
});

app.delete('/api/v1/queries/:id', (req, res) => {
  if (!queries.has(req.params.id)) {
    return res.status(404).json({ error: 'Query not found' });
  }
  queries.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// USERS & TEAMS
// ============================================

app.post('/api/v1/users', (req, res) => {
  const id = uuidv4();
  const user = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    status: req.body.status || 'active'
  };
  users.set(id, user);
  res.status(201).json(user);
});

app.get('/api/v1/users', (req, res) => {
  const { teamId, role, status, search } = req.query;
  let results = Array.from(users.values());

  if (teamId) results = results.filter(u => u.teams?.includes(teamId));
  if (role) results = results.filter(u => u.role === role);
  if (status) results = results.filter(u => u.status === status);
  if (search) {
    results = results.filter(u =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/users/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.put('/api/v1/users/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const updated = {
    ...user,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  users.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/users/:id', (req, res) => {
  if (!users.has(req.params.id)) {
    return res.status(404).json({ error: 'User not found' });
  }
  users.delete(req.params.id);
  res.status(204).send();
});

app.post('/api/v1/teams', (req, res) => {
  const id = uuidv4();
  const team = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user),
    memberCount: 0
  };
  teams.set(id, team);
  res.status(201).json(team);
});

app.get('/api/v1/teams', (req, res) => {
  const { search } = req.query;
  let results = Array.from(teams.values());

  if (search) {
    results = results.filter(t =>
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({ data: results, total: results.length });
});

app.get('/api/v1/teams/:id', (req, res) => {
  const team = teams.get(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });
  res.json(team);
});

app.put('/api/v1/teams/:id', (req, res) => {
  const team = teams.get(req.params.id);
  if (!team) return res.status(404).json({ error: 'Team not found' });

  const updated = {
    ...team,
    ...req.body,
    id: req.params.id,
    updatedAt: timestamp(),
    updatedBy: req.body.user || 'system'
  };
  teams.set(req.params.id, updated);
  res.json(updated);
});

app.delete('/api/v1/teams/:id', (req, res) => {
  if (!teams.has(req.params.id)) {
    return res.status(404).json({ error: 'Team not found' });
  }
  teams.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// OWNERSHIP
// ============================================

app.post('/api/v1/ownership', (req, res) => {
  const id = uuidv4();
  const ownership = {
    id,
    ...req.body,
    ...createAuditInfo(req.body.user)
  };
  owners.set(id, ownership);
  res.status(201).json(ownership);
});

app.get('/api/v1/ownership', (req, res) => {
  const { entityId, entityType, ownerId, ownerType } = req.query;
  let results = Array.from(owners.values());

  if (entityId) results = results.filter(o => o.entityId === entityId);
  if (entityType) results = results.filter(o => o.entityType === entityType);
  if (ownerId) results = results.filter(o => o.ownerId === ownerId);
  if (ownerType) results = results.filter(o => o.ownerType === ownerType);

  res.json({ data: results, total: results.length });
});

app.delete('/api/v1/ownership/:id', (req, res) => {
  if (!owners.has(req.params.id)) {
    return res.status(404).json({ error: 'Ownership record not found' });
  }
  owners.delete(req.params.id);
  res.status(204).send();
});

// ============================================
// SEARCH & DISCOVERY
// ============================================

app.get('/api/v1/search', (req, res) => {
  const { q, type, limit = 50 } = req.query;
  const searchTerm = q?.toLowerCase();
  const results = [];

  if (!searchTerm) {
    return res.json({ data: [], total: 0 });
  }

  const searchInMap = (map, entityType) => {
    return Array.from(map.values())
      .filter(item =>
        (!type || type === entityType) &&
        (item.name?.toLowerCase().includes(searchTerm) ||
         item.description?.toLowerCase().includes(searchTerm))
      )
      .map(item => ({ ...item, entityType }));
  };

  results.push(...searchInMap(dataSources, 'datasource'));
  results.push(...searchInMap(databases, 'database'));
  results.push(...searchInMap(schemas, 'schema'));
  results.push(...searchInMap(tables, 'table'));
  results.push(...searchInMap(columns, 'column'));
  results.push(...searchInMap(glossary, 'glossary'));
  results.push(...searchInMap(tags, 'tag'));

  const limitedResults = results.slice(0, parseInt(limit));

  res.json({ data: limitedResults, total: results.length });
});

// ============================================
// ANALYTICS & METRICS
// ============================================

app.get('/api/v1/analytics/overview', (req, res) => {
  res.json({
    dataSources: dataSources.size,
    databases: databases.size,
    schemas: schemas.size,
    tables: tables.size,
    columns: columns.size,
    glossaryTerms: glossary.size,
    tags: tags.size,
    users: users.size,
    teams: teams.size,
    lineageConnections: lineage.size,
    dataQualityRules: dataQualityRules.size
  });
});

app.get('/api/v1/analytics/popular', (req, res) => {
  const queriesArray = Array.from(queries.values())
    .sort((a, b) => (b.executionCount || 0) - (a.executionCount || 0))
    .slice(0, 10);

  res.json({
    popularQueries: queriesArray,
    recentlyUpdated: Array.from(tables.values())
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 10)
  });
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: timestamp(),
    version: '1.0.0'
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Data Catalog API',
    version: '1.0.0',
    documentation: '/api/v1/docs',
    endpoints: {
      dataSources: '/api/v1/datasources',
      databases: '/api/v1/databases',
      schemas: '/api/v1/schemas',
      tables: '/api/v1/tables',
      columns: '/api/v1/columns',
      lineage: '/api/v1/lineage',
      glossary: '/api/v1/glossary',
      tags: '/api/v1/tags',
      classifications: '/api/v1/classifications',
      dataQuality: '/api/v1/data-quality/rules',
      queries: '/api/v1/queries',
      users: '/api/v1/users',
      teams: '/api/v1/teams',
      ownership: '/api/v1/ownership',
      search: '/api/v1/search',
      analytics: '/api/v1/analytics/overview',
      health: '/api/v1/health'
    }
  });
});

app.get('/api/v1/docs', (req, res) => {
  res.json({
    title: 'Data Catalog API Documentation',
    version: '1.0.0',
    description: 'Complete REST API for enterprise data catalog management',
    features: [
      'Data source registration and management',
      'Database, schema, table, and column tracking',
      'Data lineage tracking (upstream/downstream)',
      'Business glossary management',
      'Tags and classification system',
      'Data quality rules',
      'Query management and tracking',
      'User and team management',
      'Ownership tracking',
      'Full-text search and discovery',
      'Analytics and metrics'
    ],
    endpoints: {
      'Data Sources': {
        'POST /api/v1/datasources': 'Create data source',
        'GET /api/v1/datasources': 'List data sources',
        'GET /api/v1/datasources/:id': 'Get data source',
        'PUT /api/v1/datasources/:id': 'Update data source',
        'DELETE /api/v1/datasources/:id': 'Delete data source'
      },
      'Databases': {
        'POST /api/v1/databases': 'Create database',
        'GET /api/v1/databases': 'List databases',
        'GET /api/v1/databases/:id': 'Get database',
        'PUT /api/v1/databases/:id': 'Update database',
        'DELETE /api/v1/databases/:id': 'Delete database'
      },
      'Schemas': {
        'POST /api/v1/schemas': 'Create schema',
        'GET /api/v1/schemas': 'List schemas',
        'GET /api/v1/schemas/:id': 'Get schema',
        'PUT /api/v1/schemas/:id': 'Update schema',
        'DELETE /api/v1/schemas/:id': 'Delete schema'
      },
      'Tables': {
        'POST /api/v1/tables': 'Create table',
        'GET /api/v1/tables': 'List tables',
        'GET /api/v1/tables/:id': 'Get table with columns',
        'PUT /api/v1/tables/:id': 'Update table',
        'DELETE /api/v1/tables/:id': 'Delete table'
      },
      'Columns': {
        'POST /api/v1/columns': 'Create column',
        'GET /api/v1/columns': 'List columns',
        'GET /api/v1/columns/:id': 'Get column',
        'PUT /api/v1/columns/:id': 'Update column',
        'DELETE /api/v1/columns/:id': 'Delete column'
      },
      'Lineage': {
        'POST /api/v1/lineage': 'Create lineage connection',
        'GET /api/v1/lineage': 'Get lineage (supports upstream/downstream)',
        'GET /api/v1/lineage/:id': 'Get lineage entry',
        'DELETE /api/v1/lineage/:id': 'Delete lineage entry'
      },
      'Glossary': {
        'POST /api/v1/glossary': 'Create glossary term',
        'GET /api/v1/glossary': 'List glossary terms',
        'GET /api/v1/glossary/:id': 'Get glossary term',
        'PUT /api/v1/glossary/:id': 'Update glossary term',
        'DELETE /api/v1/glossary/:id': 'Delete glossary term'
      },
      'Tags & Classifications': {
        'POST /api/v1/tags': 'Create tag',
        'GET /api/v1/tags': 'List tags',
        'GET /api/v1/tags/:id': 'Get tag',
        'DELETE /api/v1/tags/:id': 'Delete tag',
        'POST /api/v1/classifications': 'Create classification',
        'GET /api/v1/classifications': 'List classifications',
        'GET /api/v1/classifications/:id': 'Get classification',
        'DELETE /api/v1/classifications/:id': 'Delete classification'
      },
      'Data Quality': {
        'POST /api/v1/data-quality/rules': 'Create quality rule',
        'GET /api/v1/data-quality/rules': 'List quality rules',
        'GET /api/v1/data-quality/rules/:id': 'Get quality rule',
        'PUT /api/v1/data-quality/rules/:id': 'Update quality rule',
        'DELETE /api/v1/data-quality/rules/:id': 'Delete quality rule'
      },
      'Queries': {
        'POST /api/v1/queries': 'Save query',
        'GET /api/v1/queries': 'List queries',
        'GET /api/v1/queries/:id': 'Get query',
        'PUT /api/v1/queries/:id': 'Update query',
        'POST /api/v1/queries/:id/execute': 'Log query execution',
        'DELETE /api/v1/queries/:id': 'Delete query'
      },
      'Users & Teams': {
        'POST /api/v1/users': 'Create user',
        'GET /api/v1/users': 'List users',
        'GET /api/v1/users/:id': 'Get user',
        'PUT /api/v1/users/:id': 'Update user',
        'DELETE /api/v1/users/:id': 'Delete user',
        'POST /api/v1/teams': 'Create team',
        'GET /api/v1/teams': 'List teams',
        'GET /api/v1/teams/:id': 'Get team',
        'PUT /api/v1/teams/:id': 'Update team',
        'DELETE /api/v1/teams/:id': 'Delete team'
      },
      'Ownership': {
        'POST /api/v1/ownership': 'Assign ownership',
        'GET /api/v1/ownership': 'List ownership records',
        'DELETE /api/v1/ownership/:id': 'Remove ownership'
      },
      'Search & Discovery': {
        'GET /api/v1/search': 'Search across all entities'
      },
      'Analytics': {
        'GET /api/v1/analytics/overview': 'Get catalog overview metrics',
        'GET /api/v1/analytics/popular': 'Get popular queries and recent updates'
      }
    }
  });
});

app.listen(PORT, () => {
  console.log(`Data Catalog API running on port ${PORT}`);
  console.log(`Documentation available at http://localhost:${PORT}/api/v1/docs`);
});
