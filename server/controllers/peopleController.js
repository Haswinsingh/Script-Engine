import { ProductionPerson } from '../models/ProductionPerson.js';
import { Character } from '../models/Character.js';
import { CatalogItem } from '../models/CatalogItem.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/projects/:projectId/people
export const getPeople = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const {
      type, // 'cast', 'crew', 'vendor'
      department,
      actingCategory,
      businessCategory,
      status,
      character,
      scene,
      shootDay,
      search,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 100
    } = req.query;

    const query = { projectId };
    if (type && type !== 'all') {
      query.type = type;
    }
    if (department && department !== 'All Departments') {
      query.department = department;
    }
    if (actingCategory && actingCategory !== 'All Cast') {
      query.actingCategory = actingCategory;
    }
    if (businessCategory && businessCategory !== 'All Vendors') {
      query.businessCategory = businessCategory;
    }
    if (status && status !== 'All Status') {
      query.status = status;
    }
    if (character) {
      query.characterName = { $regex: character, $options: 'i' };
    }
    if (scene) {
      query.assignedScenes = { $in: [scene] };
    }
    if (shootDay) {
      query.shootDays = { $in: [shootDay] };
    }
    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { name: { $regex: s, $options: 'i' } },
        { characterName: { $regex: s, $options: 'i' } },
        { department: { $regex: s, $options: 'i' } },
        { jobTitle: { $regex: s, $options: 'i' } },
        { companyName: { $regex: s, $options: 'i' } },
        { email: { $regex: s, $options: 'i' } },
        { phone: { $regex: s, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortField = sort === 'name' ? 'name' : sort === 'department' ? 'department' : sort === 'status' ? 'status' : 'createdAt';

    if (getDBStatus()) {
      const totalCount = await ProductionPerson.countDocuments(query);
      const people = await ProductionPerson.find(query)
        .sort({ [sortField]: sortOrder })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      // Category breakdown counts for sidebar
      const allPeopleInProject = await ProductionPerson.find({ projectId }).select('type department actingCategory businessCategory status');

      const counts = {
        total: allPeopleInProject.length,
        castTotal: allPeopleInProject.filter((p) => p.type === 'cast').length,
        crewTotal: allPeopleInProject.filter((p) => p.type === 'crew').length,
        vendorTotal: allPeopleInProject.filter((p) => p.type === 'vendor').length,
        byCategory: {},
        byDepartment: {}
      };

      allPeopleInProject.forEach((p) => {
        if (p.actingCategory) counts.byCategory[p.actingCategory] = (counts.byCategory[p.actingCategory] || 0) + 1;
        if (p.department) counts.byDepartment[p.department] = (counts.byDepartment[p.department] || 0) + 1;
        if (p.businessCategory) counts.byCategory[p.businessCategory] = (counts.byCategory[p.businessCategory] || 0) + 1;
      });

      return res.json({
        people,
        total: totalCount,
        page: Number(page),
        counts
      });
    } else {
      let filtered = (memoryStore.people || []).filter((p) => p.projectId.toString() === projectId.toString());
      const allInProject = [...filtered];

      if (type && type !== 'all') filtered = filtered.filter((p) => p.type === type);
      if (department && department !== 'All Departments') filtered = filtered.filter((p) => p.department === department);
      if (actingCategory && actingCategory !== 'All Cast') filtered = filtered.filter((p) => p.actingCategory === actingCategory);
      if (businessCategory && businessCategory !== 'All Vendors') filtered = filtered.filter((p) => p.businessCategory === businessCategory);
      if (status && status !== 'All Status') filtered = filtered.filter((p) => p.status === status);
      if (character) filtered = filtered.filter((p) => p.characterName?.toLowerCase().includes(character.toLowerCase()));
      if (scene) filtered = filtered.filter((p) => (p.assignedScenes || []).includes(scene));
      if (shootDay) filtered = filtered.filter((p) => (p.shootDays || []).includes(shootDay));
      if (search && search.trim()) {
        const s = search.trim().toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name?.toLowerCase().includes(s) ||
            p.characterName?.toLowerCase().includes(s) ||
            p.department?.toLowerCase().includes(s) ||
            p.jobTitle?.toLowerCase().includes(s) ||
            p.companyName?.toLowerCase().includes(s) ||
            p.email?.toLowerCase().includes(s) ||
            p.phone?.toLowerCase().includes(s)
        );
      }

      filtered.sort((a, b) => {
        const valA = a[sortField] || '';
        const valB = b[sortField] || '';
        return sortOrder === 1 ? (valA > valB ? 1 : -1) : valA < valB ? 1 : -1;
      });

      const counts = {
        total: allInProject.length,
        castTotal: allInProject.filter((p) => p.type === 'cast').length,
        crewTotal: allInProject.filter((p) => p.type === 'crew').length,
        vendorTotal: allInProject.filter((p) => p.type === 'vendor').length,
        byCategory: {},
        byDepartment: {}
      };

      allInProject.forEach((p) => {
        if (p.actingCategory) counts.byCategory[p.actingCategory] = (counts.byCategory[p.actingCategory] || 0) + 1;
        if (p.department) counts.byDepartment[p.department] = (counts.byDepartment[p.department] || 0) + 1;
        if (p.businessCategory) counts.byCategory[p.businessCategory] = (counts.byCategory[p.businessCategory] || 0) + 1;
      });

      return res.json({
        people: filtered.slice((page - 1) * limit, page * limit),
        total: filtered.length,
        page: Number(page),
        counts
      });
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:projectId/people/:personId
export const getPersonById = async (req, res, next) => {
  try {
    const { projectId, personId } = req.params;
    if (getDBStatus()) {
      const person = await ProductionPerson.findOne({ _id: personId, projectId });
      if (!person) return res.status(404).json({ message: 'Production person not found' });
      return res.json({ person });
    } else {
      const person = (memoryStore.people || []).find(
        (p) => p._id.toString() === personId.toString() && p.projectId.toString() === projectId.toString()
      );
      if (!person) return res.status(404).json({ message: 'Production person not found' });
      return res.json({ person });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/people
export const createPerson = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const body = req.body;

    if (!body.name || !body.name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!['cast', 'crew', 'vendor'].includes(body.type)) {
      return res.status(400).json({ message: 'Invalid person type. Must be cast, crew, or vendor.' });
    }

    const payload = {
      projectId,
      type: body.type,
      name: body.name.trim(),
      photo: body.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(body.name.trim())}`,
      email: body.email ? body.email.trim().toLowerCase() : '',
      phone: body.phone || '',
      address: body.address || '',
      status: body.status || 'Active',

      // Cast
      characterName: body.characterName || '',
      characterId: body.characterId || null,
      characterDescription: body.characterDescription || '',
      characterType: body.characterType || 'Supporting',
      actingCategory: body.actingCategory || (body.type === 'cast' ? 'Supporting Actor' : ''),
      languages: Array.isArray(body.languages) ? body.languages : [],
      skills: Array.isArray(body.skills) ? body.skills : [],
      specialAbilities: body.specialAbilities || '',
      agentName: body.agentName || '',
      agentEmail: body.agentEmail || '',
      agentPhone: body.agentPhone || '',
      managerDetails: body.managerDetails || '',

      // Crew
      department: body.department || (body.type === 'crew' ? 'Production' : ''),
      jobTitle: body.jobTitle || '',
      experience: body.experience || '',
      specialization: body.specialization || '',
      assignedResponsibilities: body.assignedResponsibilities || '',

      // Vendor
      companyName: body.companyName || '',
      contactPerson: body.contactPerson || '',
      businessCategory: body.businessCategory || '',
      website: body.website || '',
      servicesProvided: body.servicesProvided || '',
      equipmentResources: body.equipmentResources || '',
      quotationAmount: Number(body.quotationAmount) || 0,
      agreedAmount: Number(body.agreedAmount) || 0,
      paymentStatus: body.paymentStatus || 'Pending',
      paymentTerms: body.paymentTerms || 'Net 30',

      // Production & Scheduling
      assignedScenes: Array.isArray(body.assignedScenes) ? body.assignedScenes : [],
      shootDays: Array.isArray(body.shootDays) ? body.shootDays : [],
      availabilityStartDate: body.availabilityStartDate || null,
      availabilityEndDate: body.availabilityEndDate || null,
      unavailableDates: Array.isArray(body.unavailableDates) ? body.unavailableDates : [],
      confirmedShootDates: Array.isArray(body.confirmedShootDates) ? body.confirmedShootDates : [],
      callTime: body.callTime || '07:00 AM',
      contractStatus: body.contractStatus || 'Draft',
      dailyRate: Number(body.dailyRate) || 0,
      totalCost: Number(body.totalCost) || 0,
      documents: Array.isArray(body.documents) ? body.documents : [],
      notes: body.notes || '',
      activityHistory: [
        {
          action: 'Created',
          user: req.user?.name || 'Production Office',
          timestamp: new Date(),
          details: `Added ${body.type.toUpperCase()}: ${body.name.trim()}`
        }
      ],
      createdBy: req.user?._id
    };

    if (getDBStatus()) {
      const person = await ProductionPerson.create(payload);
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() }).catch(() => null);
      return res.status(201).json({ person });
    } else {
      const person = { _id: 'per_' + Date.now(), ...payload, createdAt: new Date(), updatedAt: new Date() };
      memoryStore.people = memoryStore.people || [];
      memoryStore.people.push(person);
      return res.status(201).json({ person });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:projectId/people/:personId
export const updatePerson = async (req, res, next) => {
  try {
    const { projectId, personId } = req.params;
    const updates = { ...req.body };
    delete updates._id;
    delete updates.projectId;

    const historyEntry = {
      action: 'Updated',
      user: req.user?.name || 'Production Office',
      timestamp: new Date(),
      details: updates.name ? `Updated details for ${updates.name}` : 'Updated profile properties'
    };

    if (getDBStatus()) {
      const person = await ProductionPerson.findOne({ _id: personId, projectId });
      if (!person) return res.status(404).json({ message: 'Production person not found' });

      Object.assign(person, updates);
      person.activityHistory = person.activityHistory || [];
      person.activityHistory.unshift(historyEntry);
      if (person.activityHistory.length > 50) person.activityHistory = person.activityHistory.slice(0, 50);

      await person.save();
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() }).catch(() => null);
      return res.json({ person });
    } else {
      const index = (memoryStore.people || []).findIndex(
        (p) => p._id.toString() === personId.toString() && p.projectId.toString() === projectId.toString()
      );
      if (index === -1) return res.status(404).json({ message: 'Production person not found' });

      const existing = memoryStore.people[index];
      const updated = {
        ...existing,
        ...updates,
        activityHistory: [historyEntry, ...(existing.activityHistory || [])],
        updatedAt: new Date()
      };
      memoryStore.people[index] = updated;
      return res.json({ person: updated });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:projectId/people/:personId
export const deletePerson = async (req, res, next) => {
  try {
    const { projectId, personId } = req.params;

    if (getDBStatus()) {
      const person = await ProductionPerson.findOneAndDelete({ _id: personId, projectId });
      if (!person) return res.status(404).json({ message: 'Production person not found' });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() }).catch(() => null);
      return res.json({ message: 'Production person removed successfully', id: personId });
    } else {
      const index = (memoryStore.people || []).findIndex(
        (p) => p._id.toString() === personId.toString() && p.projectId.toString() === projectId.toString()
      );
      if (index === -1) return res.status(404).json({ message: 'Production person not found' });
      memoryStore.people.splice(index, 1);
      return res.json({ message: 'Production person removed successfully', id: personId });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/people/bulk-delete
export const bulkDeletePeople = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { personIds } = req.body;

    if (!Array.isArray(personIds) || !personIds.length) {
      return res.status(400).json({ message: 'No person IDs provided' });
    }

    if (getDBStatus()) {
      const result = await ProductionPerson.deleteMany({ _id: { $in: personIds }, projectId });
      return res.json({ message: `Successfully deleted ${result.deletedCount} records`, deletedCount: result.deletedCount });
    } else {
      const initial = (memoryStore.people || []).length;
      memoryStore.people = (memoryStore.people || []).filter(
        (p) => !(p.projectId.toString() === projectId.toString() && personIds.includes(p._id.toString()))
      );
      const count = initial - memoryStore.people.length;
      return res.json({ message: `Successfully deleted ${count} records`, deletedCount: count });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/people/character-assignment
// Links a screenplay Character with an Actor (Played By relationship)
export const assignCharacterToActor = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { actorId, characterId, characterName } = req.body;

    if (!actorId) return res.status(400).json({ message: 'Actor ID is required' });

    if (getDBStatus()) {
      const actor = await ProductionPerson.findOne({ _id: actorId, projectId, type: 'cast' });
      if (!actor) return res.status(404).json({ message: 'Cast member not found' });

      actor.characterId = characterId || actor.characterId;
      actor.characterName = characterName || actor.characterName;
      actor.activityHistory.unshift({
        action: 'Assigned Character',
        user: req.user?.name || 'Casting Director',
        timestamp: new Date(),
        details: `Linked to Character "${actor.characterName}"`
      });
      await actor.save();

      return res.json({ message: 'Character assigned successfully', actor });
    } else {
      const actor = (memoryStore.people || []).find(
        (p) => p._id.toString() === actorId.toString() && p.projectId.toString() === projectId.toString() && p.type === 'cast'
      );
      if (!actor) return res.status(404).json({ message: 'Cast member not found' });

      actor.characterId = characterId || actor.characterId;
      actor.characterName = characterName || actor.characterName;
      actor.activityHistory = [
        {
          action: 'Assigned Character',
          user: req.user?.name || 'Casting Director',
          timestamp: new Date(),
          details: `Linked to Character "${actor.characterName}"`
        },
        ...(actor.activityHistory || [])
      ];
      return res.json({ message: 'Character assigned successfully', actor });
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:projectId/people/call-sheet
// Retrieves call sheet data for a specific shoot day
export const getCallSheetData = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { shootDay = 'Day 1' } = req.query;

    let people = [];
    let catalogItems = [];

    if (getDBStatus()) {
      people = await ProductionPerson.find({ projectId });
      catalogItems = await CatalogItem.find({ projectId });
    } else {
      people = (memoryStore.people || []).filter((p) => p.projectId.toString() === projectId.toString());
      catalogItems = (memoryStore.catalogItems || []).filter((c) => c.projectId.toString() === projectId.toString());
    }

    // Required Cast for Shoot Day
    const requiredCast = people.filter(
      (p) => p.type === 'cast' && (p.shootDays || []).some((sd) => sd.toLowerCase().includes(shootDay.toLowerCase()))
    );

    // Required Crew for Shoot Day
    const requiredCrew = people.filter(
      (p) => p.type === 'crew' && (p.shootDays || []).some((sd) => sd.toLowerCase().includes(shootDay.toLowerCase()))
    );

    // Relevant Vendor Contacts (separate from cast/crew)
    const vendors = people.filter((p) => p.type === 'vendor');

    // Required Catalog Assets (Props, Wardrobe, Equipment, Vehicles) for Shoot Day
    const requiredAssets = catalogItems.filter(
      (item) => (item.shootDays || []).some((sd) => sd.toLowerCase().includes(shootDay.toLowerCase()))
    );

    // Associated Scenes for Shoot Day (aggregate from assets and cast)
    const sceneSet = new Set();
    requiredCast.forEach((c) => (c.assignedScenes || []).forEach((s) => sceneSet.add(s)));
    requiredAssets.forEach((a) => (a.associatedScenes || []).forEach((s) => sceneSet.add(s)));

    return res.json({
      shootDay,
      date: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      scenes: Array.from(sceneSet),
      cast: requiredCast,
      crew: requiredCrew,
      assets: requiredAssets,
      vendors
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:projectId/people/reports
export const getPeopleReports = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    let people = [];
    if (getDBStatus()) {
      people = await ProductionPerson.find({ projectId }).sort({ type: 1, department: 1, name: 1 });
    } else {
      people = (memoryStore.people || []).filter((p) => p.projectId.toString() === projectId.toString());
    }

    const castList = people.filter((p) => p.type === 'cast');
    const crewList = people.filter((p) => p.type === 'crew');
    const vendorList = people.filter((p) => p.type === 'vendor');

    // Department grouping for crew
    const departmentGroup = {};
    crewList.forEach((c) => {
      const dept = c.department || 'General Crew';
      departmentGroup[dept] = departmentGroup[dept] || [];
      departmentGroup[dept].push(c);
    });

    // Remuneration / Budget analysis
    const castCost = castList.reduce((acc, c) => acc + (c.totalCost || c.dailyRate * (c.shootDays?.length || 1)), 0);
    const crewCost = crewList.reduce((acc, c) => acc + (c.totalCost || c.dailyRate * (c.shootDays?.length || 1)), 0);
    const vendorCost = vendorList.reduce((acc, v) => acc + (v.agreedAmount || v.quotationAmount || 0), 0);

    return res.json({
      totalPeople: people.length,
      castCount: castList.length,
      crewCount: crewList.length,
      vendorCount: vendorList.length,
      budgetSummary: {
        totalRemuneration: castCost + crewCost + vendorCost,
        castCost,
        crewCost,
        vendorCost
      },
      castList,
      crewList,
      vendorList,
      departmentGroup
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/people/import
export const importPeople = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { people } = req.body;

    if (!Array.isArray(people) || !people.length) {
      return res.status(400).json({ message: 'No valid records to import' });
    }

    const created = [];
    const errors = [];

    for (let i = 0; i < people.length; i++) {
      const raw = people[i];
      if (!raw.name || !raw.name.trim()) {
        errors.push({ row: i + 1, error: 'Name is missing' });
        continue;
      }

      const payload = {
        projectId,
        name: raw.name.trim(),
        type: ['cast', 'crew', 'vendor'].includes(raw.type?.toLowerCase()) ? raw.type.toLowerCase() : 'crew',
        email: raw.email || '',
        phone: raw.phone || '',
        status: raw.status || 'Confirmed',
        characterName: raw.characterName || '',
        characterType: raw.characterType || 'Lead',
        actingCategory: raw.actingCategory || 'Lead Actor',
        department: raw.department || 'Production',
        jobTitle: raw.jobTitle || raw.role || '',
        companyName: raw.companyName || '',
        businessCategory: raw.businessCategory || '',
        dailyRate: Number(raw.dailyRate) || 0,
        totalCost: Number(raw.totalCost) || 0,
        agreedAmount: Number(raw.agreedAmount) || 0,
        shootDays: Array.isArray(raw.shootDays)
          ? raw.shootDays
          : typeof raw.shootDays === 'string'
          ? raw.shootDays.split(';').map((s) => Number(s.trim())).filter(Boolean)
          : [],
        assignedScenes: Array.isArray(raw.assignedScenes)
          ? raw.assignedScenes
          : typeof raw.assignedScenes === 'string'
          ? raw.assignedScenes.split(';').map((s) => s.trim()).filter(Boolean)
          : [],
        notes: raw.notes || '',
        activityHistory: [
          {
            action: 'Imported via CSV',
            user: req.user?.name || 'Production Coordinator',
            timestamp: new Date()
          }
        ]
      };

      if (getDBStatus()) {
        const doc = await ProductionPerson.create(payload);
        created.push(doc);
      } else {
        const doc = {
          _id: 'per_' + Date.now() + '_' + i,
          ...payload,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        memoryStore.people = memoryStore.people || [];
        memoryStore.people.push(doc);
        created.push(doc);
      }
    }

    return res.status(201).json({
      message: `Successfully imported ${created.length} people with ${errors.length} skipped`,
      importedCount: created.length,
      errors
    });
  } catch (error) {
    next(error);
  }
};
