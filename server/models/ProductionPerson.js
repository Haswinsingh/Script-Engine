import mongoose from 'mongoose';

const productionPersonSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: ['cast', 'crew', 'vendor'],
      default: 'cast',
      index: true
    },
    name: { type: String, required: true, trim: true },
    photo: { type: String, default: '' },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Active', 'Confirmed', 'Pending', 'On Hold', 'Released', 'Cancelled'],
      default: 'Active'
    },

    // ==========================================
    // CAST SPECIFIC
    // ==========================================
    characterName: { type: String, default: '' },
    characterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Character', default: null },
    characterDescription: { type: String, default: '' },
    characterType: {
      type: String,
      enum: ['Lead', 'Supporting', 'Character Actor', 'Stunt', 'Background', 'Extra', 'Voice', ''],
      default: 'Supporting'
    },
    actingCategory: {
      type: String,
      enum: ['Lead Actor', 'Supporting Actor', 'Character Actor', 'Stunt Performer', 'Background Artist', 'Extra', 'Voice Artist', ''],
      default: 'Supporting Actor'
    },
    languages: [{ type: String }],
    skills: [{ type: String }],
    specialAbilities: { type: String, default: '' },
    agentName: { type: String, default: '' },
    agentEmail: { type: String, default: '' },
    agentPhone: { type: String, default: '' },
    managerDetails: { type: String, default: '' },

    // ==========================================
    // CREW SPECIFIC
    // ==========================================
    department: {
      type: String,
      enum: [
        'Direction',
        'Production',
        'Assistant Direction',
        'Cinematography',
        'Camera',
        'Lighting',
        'Sound',
        'Art Department',
        'Costume & Wardrobe',
        'Makeup & Hair',
        'Editing',
        'VFX',
        'Post Production',
        'Transportation',
        'Security',
        'General Crew',
        ''
      ],
      default: ''
    },
    jobTitle: { type: String, default: '' },
    experience: { type: String, default: '' },
    specialization: { type: String, default: '' },
    assignedResponsibilities: { type: String, default: '' },

    // ==========================================
    // VENDOR SPECIFIC
    // ==========================================
    companyName: { type: String, default: '' },
    contactPerson: { type: String, default: '' },
    businessCategory: {
      type: String,
      enum: [
        'Equipment Rentals',
        'Location Services',
        'Catering',
        'Transportation',
        'Accommodation',
        'Production Suppliers',
        'Other Vendors',
        ''
      ],
      default: ''
    },
    website: { type: String, default: '' },
    servicesProvided: { type: String, default: '' },
    equipmentResources: { type: String, default: '' },
    quotationAmount: { type: Number, default: 0 },
    agreedAmount: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Partial', 'Paid'],
      default: 'Pending'
    },
    paymentTerms: { type: String, default: 'Net 30' },

    // ==========================================
    // PRODUCTION, SCHEDULING & CONTRACT
    // ==========================================
    assignedScenes: [{ type: String }],
    shootDays: [{ type: String }],
    availabilityStartDate: { type: Date, default: null },
    availabilityEndDate: { type: Date, default: null },
    unavailableDates: [{ type: String }], // format: YYYY-MM-DD
    confirmedShootDates: [{ type: String }], // format: YYYY-MM-DD
    callTime: { type: String, default: '07:00 AM' },
    contractStatus: {
      type: String,
      enum: ['Draft', 'Sent', 'Signed', 'Pending', 'Terminated'],
      default: 'Draft'
    },
    dailyRate: { type: Number, default: 0 },
    totalCost: { type: Number, default: 0 },
    documents: [
      {
        name: { type: String, default: '' },
        url: { type: String, default: '' },
        docType: { type: String, default: 'Agreement' },
        size: { type: Number, default: 0 }
      }
    ],
    notes: { type: String, default: '' },
    activityHistory: [
      {
        action: { type: String, default: '' },
        user: { type: String, default: 'Production Team' },
        timestamp: { type: Date, default: Date.now },
        details: { type: String, default: '' }
      }
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

productionPersonSchema.index({ projectId: 1, type: 1 });
productionPersonSchema.index({ projectId: 1, department: 1 });
productionPersonSchema.index({ projectId: 1, status: 1 });
productionPersonSchema.index({ name: 'text', characterName: 'text', companyName: 'text' });

export const ProductionPerson = mongoose.models.ProductionPerson || mongoose.model('ProductionPerson', productionPersonSchema);

