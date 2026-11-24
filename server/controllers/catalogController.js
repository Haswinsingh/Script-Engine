import { CatalogItem } from '../models/CatalogItem.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/projects/:projectId/catalog
export const getCatalogItems = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { category, status, scene, shootDay, search, sort = 'createdAt', order = 'desc', page = 1, limit = 100 } = req.query;

    const query = { projectId };
    if (category && category !== 'All Items' && category !== 'All') {
      query.category = category;
    }
    if (status && status !== 'All Status' && status !== 'All') {
      query.status = status;
    }
    if (scene) {
      query.associatedScenes = { $in: [scene] };
    }
    if (shootDay) {
      query.shootDays = { $in: [shootDay] };
    }
    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { name: { $regex: s, $options: 'i' } },
        { description: { $regex: s, $options: 'i' } },
        { itemCode: { $regex: s, $options: 'i' } },
        { vendor: { $regex: s, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortField = sort === 'name' ? 'name' : sort === 'status' ? 'status' : sort === 'estimatedCost' ? 'estimatedCost' : 'createdAt';

    if (getDBStatus()) {
      const totalCount = await CatalogItem.countDocuments(query);
      const items = await CatalogItem.find(query)
        .sort({ [sortField]: sortOrder })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      // Category breakdown counts
      const countsAgg = await CatalogItem.aggregate([
        { $match: { projectId: new CatalogItem().schema.paths.projectId.cast(projectId) } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]).catch(() => []);

      const categoryCounts = { 'All Items': totalCount };
      countsAgg.forEach((c) => {
        if (c._id) categoryCounts[c._id] = c.count;
      });

      return res.json({
        items,
        total: totalCount,
        page: Number(page),
        categoryCounts
      });
    } else {
      let filtered = (memoryStore.catalogItems || []).filter((i) => i.projectId.toString() === projectId.toString());
      if (category && category !== 'All Items' && category !== 'All') {
        filtered = filtered.filter((i) => i.category === category);
      }
      if (status && status !== 'All Status' && status !== 'All') {
        filtered = filtered.filter((i) => i.status === status);
      }
      if (scene) {
        filtered = filtered.filter((i) => (i.associatedScenes || []).includes(scene));
      }
      if (shootDay) {
        filtered = filtered.filter((i) => (i.shootDays || []).includes(shootDay));
      }
      if (search && search.trim()) {
        const s = search.trim().toLowerCase();
        filtered = filtered.filter(
          (i) =>
            i.name?.toLowerCase().includes(s) ||
            i.description?.toLowerCase().includes(s) ||
            i.itemCode?.toLowerCase().includes(s) ||
            i.vendor?.toLowerCase().includes(s)
        );
      }

      const totalCount = filtered.length;
      const categoryCounts = { 'All Items': (memoryStore.catalogItems || []).filter((i) => i.projectId.toString() === projectId.toString()).length };
      (memoryStore.catalogItems || [])
        .filter((i) => i.projectId.toString() === projectId.toString())
        .forEach((i) => {
          categoryCounts[i.category] = (categoryCounts[i.category] || 0) + 1;
        });

      filtered.sort((a, b) => {
        const valA = a[sortField] || '';
        const valB = b[sortField] || '';
        return sortOrder === 1 ? (valA > valB ? 1 : -1) : valA < valB ? 1 : -1;
      });

      return res.json({
        items: filtered.slice((page - 1) * limit, page * limit),
        total: totalCount,
        page: Number(page),
        categoryCounts
      });
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:projectId/catalog/:itemId
export const getCatalogItemById = async (req, res, next) => {
  try {
    const { projectId, itemId } = req.params;
    if (getDBStatus()) {
      const item = await CatalogItem.findOne({ _id: itemId, projectId });
      if (!item) return res.status(404).json({ message: 'Catalog item not found' });
      return res.json({ item });
    } else {
      const item = (memoryStore.catalogItems || []).find(
        (i) => i._id.toString() === itemId.toString() && i.projectId.toString() === projectId.toString()
      );
      if (!item) return res.status(404).json({ message: 'Catalog item not found' });
      return res.json({ item });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/catalog
export const createCatalogItem = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const {
      name,
      category,
      description,
      itemCode,
      priority,
      status,
      associatedScenes,
      associatedCharacters,
      shootDays,
      requiredDate,
      quantity,
      responsibleDepartment,
      assignedPerson,
      estimatedCost,
      actualCost,
      rentalCost,
      purchaseCost,
      budgetAccount,
      subAccount,
      vendor,
      notes,
      referenceImages,
      attachments
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Item name is required' });
    }

    const payload = {
      projectId,
      name: name.trim(),
      category: category || 'Props',
      description: description || '',
      itemCode: itemCode || `ITEM-${Math.floor(1000 + Math.random() * 9000)}`,
      priority: priority || 'Medium',
      status: status || 'Required',
      associatedScenes: Array.isArray(associatedScenes) ? associatedScenes : [],
      associatedCharacters: Array.isArray(associatedCharacters) ? associatedCharacters : [],
      shootDays: Array.isArray(shootDays) ? shootDays : [],
      requiredDate: requiredDate || null,
      quantity: Number(quantity) || 1,
      responsibleDepartment: responsibleDepartment || 'Art Department',
      assignedPerson: assignedPerson || '',
      estimatedCost: Number(estimatedCost) || 0,
      actualCost: Number(actualCost) || 0,
      rentalCost: Number(rentalCost) || 0,
      purchaseCost: Number(purchaseCost) || 0,
      budgetAccount: budgetAccount || 'Production Assets',
      subAccount: subAccount || '',
      vendor: vendor || '',
      notes: notes || '',
      referenceImages: Array.isArray(referenceImages) ? referenceImages : [],
      attachments: Array.isArray(attachments) ? attachments : [],
      activityHistory: [
        {
          action: 'Created',
          user: req.user?.name || 'Production Coordinator',
          timestamp: new Date(),
          details: `Item "${name.trim()}" added to ${category || 'Props'}`
        }
      ],
      createdBy: req.user?._id
    };

    if (getDBStatus()) {
      const item = await CatalogItem.create(payload);
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() }).catch(() => null);
      return res.status(201).json({ item });
    } else {
      const item = { _id: 'cat_' + Date.now(), ...payload, createdAt: new Date(), updatedAt: new Date() };
      memoryStore.catalogItems = memoryStore.catalogItems || [];
      memoryStore.catalogItems.push(item);
      return res.status(201).json({ item });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:projectId/catalog/:itemId
export const updateCatalogItem = async (req, res, next) => {
  try {
    const { projectId, itemId } = req.params;
    const updates = { ...req.body };
    delete updates._id;
    delete updates.projectId;

    const historyEntry = {
      action: 'Updated',
      user: req.user?.name || 'Production Coordinator',
      timestamp: new Date(),
      details: updates.name ? `Updated details for "${updates.name}"` : 'Updated item properties'
    };

    if (getDBStatus()) {
      const item = await CatalogItem.findOne({ _id: itemId, projectId });
      if (!item) return res.status(404).json({ message: 'Catalog item not found' });

      Object.assign(item, updates);
      item.activityHistory = item.activityHistory || [];
      item.activityHistory.unshift(historyEntry);
      if (item.activityHistory.length > 50) item.activityHistory = item.activityHistory.slice(0, 50);

      await item.save();
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() }).catch(() => null);
      return res.json({ item });
    } else {
      const index = (memoryStore.catalogItems || []).findIndex(
        (i) => i._id.toString() === itemId.toString() && i.projectId.toString() === projectId.toString()
      );
      if (index === -1) return res.status(404).json({ message: 'Catalog item not found' });

      const existing = memoryStore.catalogItems[index];
      const updated = {
        ...existing,
        ...updates,
        activityHistory: [historyEntry, ...(existing.activityHistory || [])],
        updatedAt: new Date()
      };
      memoryStore.catalogItems[index] = updated;
      return res.json({ item: updated });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:projectId/catalog/:itemId
export const deleteCatalogItem = async (req, res, next) => {
  try {
    const { projectId, itemId } = req.params;

    if (getDBStatus()) {
      const item = await CatalogItem.findOneAndDelete({ _id: itemId, projectId });
      if (!item) return res.status(404).json({ message: 'Catalog item not found' });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() }).catch(() => null);
      return res.json({ message: 'Catalog item removed successfully', id: itemId });
    } else {
      const index = (memoryStore.catalogItems || []).findIndex(
        (i) => i._id.toString() === itemId.toString() && i.projectId.toString() === projectId.toString()
      );
      if (index === -1) return res.status(404).json({ message: 'Catalog item not found' });
      memoryStore.catalogItems.splice(index, 1);
      return res.json({ message: 'Catalog item removed successfully', id: itemId });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/catalog/bulk-delete
export const bulkDeleteCatalogItems = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { itemIds } = req.body;

    if (!Array.isArray(itemIds) || !itemIds.length) {
      return res.status(400).json({ message: 'No item IDs provided for bulk deletion' });
    }

    if (getDBStatus()) {
      const result = await CatalogItem.deleteMany({ _id: { $in: itemIds }, projectId });
      return res.json({ message: `Successfully deleted ${result.deletedCount} items`, deletedCount: result.deletedCount });
    } else {
      const initialLength = (memoryStore.catalogItems || []).length;
      memoryStore.catalogItems = (memoryStore.catalogItems || []).filter(
        (i) => !(i.projectId.toString() === projectId.toString() && itemIds.includes(i._id.toString()))
      );
      const deletedCount = initialLength - memoryStore.catalogItems.length;
      return res.json({ message: `Successfully deleted ${deletedCount} items`, deletedCount });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/catalog/import
export const importCatalogItems = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { items } = req.body;

    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: 'No valid records to import' });
    }

    const createdItems = [];
    const errors = [];

    for (let i = 0; i < items.length; i++) {
      const raw = items[i];
      if (!raw.name || !raw.name.trim()) {
        errors.push({ row: i + 1, error: 'Item name is missing' });
        continue;
      }

      const itemPayload = {
        projectId,
        name: raw.name.trim(),
        category: raw.category || 'Props',
        description: raw.description || '',
        itemCode: raw.itemCode || `ITEM-${Math.floor(1000 + Math.random() * 9000)}`,
        priority: raw.priority || 'Medium',
        status: raw.status || 'Required',
        associatedScenes: Array.isArray(raw.associatedScenes)
          ? raw.associatedScenes
          : typeof raw.associatedScenes === 'string'
          ? raw.associatedScenes.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
          : [],
        shootDays: Array.isArray(raw.shootDays)
          ? raw.shootDays
          : typeof raw.shootDays === 'string'
          ? raw.shootDays.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
          : [],
        estimatedCost: Number(raw.estimatedCost) || 0,
        actualCost: Number(raw.actualCost) || 0,
        rentalCost: Number(raw.rentalCost) || 0,
        purchaseCost: Number(raw.purchaseCost) || 0,
        vendor: raw.vendor || '',
        notes: raw.notes || '',
        responsibleDepartment: raw.responsibleDepartment || 'Art Department',
        assignedPerson: raw.assignedPerson || '',
        createdBy: req.user?._id
      };

      if (getDBStatus()) {
        const item = await CatalogItem.create(itemPayload);
        createdItems.push(item);
      } else {
        const item = { _id: 'cat_' + Date.now() + '_' + i, ...itemPayload, createdAt: new Date(), updatedAt: new Date() };
        memoryStore.catalogItems = memoryStore.catalogItems || [];
        memoryStore.catalogItems.push(item);
        createdItems.push(item);
      }
    }

    return res.json({
      message: `Successfully imported ${createdItems.length} items with ${errors.length} skipped`,
      importedCount: createdItems.length,
      errors
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:projectId/catalog/reports
export const getCatalogReports = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    let items = [];
    if (getDBStatus()) {
      items = await CatalogItem.find({ projectId }).sort({ category: 1, name: 1 });
    } else {
      items = (memoryStore.catalogItems || []).filter((i) => i.projectId.toString() === projectId.toString());
    }

    // Calculations & summaries
    const categoryBreakdown = {};
    const statusBreakdown = {};
    const sceneAssets = {};
    const shootDayAssets = {};
    let totalEstimated = 0;
    let totalActual = 0;
    let totalRental = 0;
    let totalPurchase = 0;

    items.forEach((item) => {
      // Category
      categoryBreakdown[item.category] = categoryBreakdown[item.category] || { count: 0, estimated: 0, actual: 0 };
      categoryBreakdown[item.category].count += 1;
      categoryBreakdown[item.category].estimated += item.estimatedCost || 0;
      categoryBreakdown[item.category].actual += item.actualCost || 0;

      // Status
      statusBreakdown[item.status] = (statusBreakdown[item.status] || 0) + 1;

      // Cost totals
      totalEstimated += item.estimatedCost || 0;
      totalActual += item.actualCost || 0;
      totalRental += item.rentalCost || 0;
      totalPurchase += item.purchaseCost || 0;

      // Scene map
      (item.associatedScenes || []).forEach((sc) => {
        sceneAssets[sc] = sceneAssets[sc] || [];
        sceneAssets[sc].push({ name: item.name, category: item.category, status: item.status });
      });

      // Shoot day map
      (item.shootDays || []).forEach((sd) => {
        shootDayAssets[sd] = shootDayAssets[sd] || [];
        shootDayAssets[sd].push({ name: item.name, category: item.category, status: item.status });
      });
    });

    return res.json({
      totalItems: items.length,
      financials: {
        totalEstimated,
        totalActual,
        totalRental,
        totalPurchase,
        variance: totalEstimated - totalActual
      },
      categoryBreakdown,
      statusBreakdown,
      sceneAssets,
      shootDayAssets,
      items
    });
  } catch (error) {
    next(error);
  }
};

