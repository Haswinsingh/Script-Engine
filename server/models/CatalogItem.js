import mongoose from 'mongoose';

const catalogItemSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Props',
        'Wardrobe',
        'Locations',
        'Vehicles',
        'Equipment',
        'Animals',
        'Special Effects (SFX)',
        'Visual Effects (VFX)',
        'Set Dressing',
        'Makeup & Hair',
        'Miscellaneous'
      ],
      default: 'Props'
    },
    description: { type: String, default: '' },
    itemCode: { type: String, default: '' },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    status: {
      type: String,
      enum: ['Required', 'Available', 'Purchased', 'Rented', 'Confirmed', 'In Use', 'Returned', 'Cancelled'],
      default: 'Required'
    },
    associatedScenes: [{ type: String }],
    associatedCharacters: [{ type: String }],
    shootDays: [{ type: String }],
    requiredDate: { type: Date, default: null },
    quantity: { type: Number, default: 1 },
    responsibleDepartment: { type: String, default: 'Art Department' },
    assignedPerson: { type: String, default: '' },
    
    // Financial details
    estimatedCost: { type: Number, default: 0 },
    actualCost: { type: Number, default: 0 },
    rentalCost: { type: Number, default: 0 },
    purchaseCost: { type: Number, default: 0 },
    budgetAccount: { type: String, default: 'Production Assets' },
    subAccount: { type: String, default: '' },
    vendor: { type: String, default: '' },

    // Additional info
    notes: { type: String, default: '' },
    referenceImages: [{ type: String }],
    attachments: [
      {
        name: { type: String, default: '' },
        url: { type: String, default: '' },
        fileType: { type: String, default: '' },
        size: { type: Number, default: 0 }
      }
    ],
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

catalogItemSchema.index({ projectId: 1, category: 1 });
catalogItemSchema.index({ projectId: 1, status: 1 });
catalogItemSchema.index({ name: 'text', description: 'text', itemCode: 'text' });

export const CatalogItem = mongoose.models.CatalogItem || mongoose.model('CatalogItem', catalogItemSchema);

