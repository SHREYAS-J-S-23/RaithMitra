const mongoose = require('mongoose');

const LoanSchema = new mongoose.Schema({
  farmerId:        { type: mongoose.Schema.Types.ObjectId, ref: "Farmer", required: true },
  bankName:        { type: String, required: true },
  loanType:        { type: String, default: "Agricultural Loan" },
  principalAmount: { type: Number, required: true },
  interestRate:    { type: Number, required: true },  // annual percentage
  takenDate:       { type: Date,   required: true },  // date loan was taken
  dueDate:         { type: Date,   required: true },  // final repayment date
  emiDay:          { type: Number, required: true, min: 1, max: 28 }, // day of month EMI is due
  emiAmount:       { type: Number },                  // auto calculated
  totalMonths:     { type: Number },                  // auto calculated
  totalPaid:       { type: Number, default: 0 },
  emisPaid:        { type: Number, default: 0 },
  remainingAmount: { type: Number },
  lastPaidDate:    { type: Date },
  status:          { type: String, enum: ["active", "closed", "overdue"], default: "active" },
  createdAt:       { type: Date, default: Date.now }
});

module.exports = mongoose.model('Loan', LoanSchema);