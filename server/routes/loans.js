const express    = require("express")
const router     = express.Router()
const Loan       = require("../models/Loan")
const authMiddleware = require("../middleware/auth")
const {
  calculateEMI,
  calculateTotalMonths,
  calculateNextEMIDate,
  isOverdue
} = require("../utils/loanCalculator")

// GET all loans with calculated fields
router.get("/", authMiddleware, async (req, res) => {
  try {
    const loans = await Loan.find({ farmerId: req.farmer.id }).sort({ createdAt: -1 })

    // Add calculated fields to each loan
    const enriched = loans.map(loan => {
      const nextEMIDate     = calculateNextEMIDate(loan.emiDay)
      const emisRemaining   = (loan.totalMonths || 0) - (loan.emisPaid || 0)
      const remainingAmount = Math.max(0, loan.principalAmount - (loan.totalPaid || 0))
      const overdue         = isOverdue(loan.emiDay, loan.lastPaidDate)
      const progressPercent = loan.totalMonths ? Math.round((loan.emisPaid / loan.totalMonths) * 100) : 0
      return { ...loan.toObject(), nextEMIDate, emisRemaining, remainingAmount, isOverdue: overdue, progressPercent }
    })
    return res.json({ success: true, data: enriched })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// POST add new loan — auto calculate EMI and total months
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { bankName, loanType, principalAmount, interestRate, takenDate, dueDate, emiDay } = req.body
    console.log("Loan POST body:", req.body)

    if (!bankName || !principalAmount || !interestRate || !takenDate || !dueDate || !emiDay) {
      return res.status(400).json({ success: false, message: "All fields are required including EMI day" })
    }

    const totalMonths = calculateTotalMonths(takenDate, dueDate)
    if (totalMonths <= 0) {
      return res.status(400).json({ success: false, message: "Due date must be after taken date" })
    }

    const emiAmount = calculateEMI(Number(principalAmount), Number(interestRate), totalMonths)

    const loan = new Loan({
      farmerId: req.farmer.id,
      bankName, loanType: loanType || "Agricultural Loan",
      principalAmount: Number(principalAmount),
      interestRate:    Number(interestRate),
      takenDate:       new Date(takenDate),
      dueDate:         new Date(dueDate),
      emiDay:          Number(emiDay),
      emiAmount, totalMonths,
      totalPaid:       0,
      emisPaid:        0,
      remainingAmount: Number(principalAmount),
      status:          "active"
    })

    await loan.save()
    return res.status(201).json({
      success: true, data: loan,
      message: `Loan added. Your EMI is ₹${emiAmount.toLocaleString("en-IN")} per month for ${totalMonths} months.`
    })
  } catch (err) {
    console.error("Loan save error:", err.message)
    return res.status(500).json({ success: false, message: err.message })
  }
})

// PUT mark EMI as paid
router.put("/:id/pay-emi", authMiddleware, async (req, res) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id, farmerId: req.farmer.id })
    if (!loan) return res.status(404).json({ success: false, message: "Loan not found" })
    loan.emisPaid     += 1
    loan.totalPaid    += loan.emiAmount
    loan.lastPaidDate  = new Date()
    loan.remainingAmount = Math.max(0, loan.principalAmount - loan.totalPaid)
    if (loan.emisPaid >= loan.totalMonths) { loan.status = "closed"; loan.remainingAmount = 0 }
    await loan.save()
    const emisRemaining = loan.totalMonths - loan.emisPaid
    const nextEMIDate   = calculateNextEMIDate(loan.emiDay)
    return res.json({
      success: true, data: loan,
      message: loan.status === "closed"
        ? "Congratulations! Loan fully repaid!"
        : `EMI paid. ${emisRemaining} EMIs remaining. Next EMI on ${nextEMIDate.toLocaleDateString("en-IN")}`
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// PUT close loan manually
router.put("/:id/close", authMiddleware, async (req, res) => {
  try {
    const loan = await Loan.findOneAndUpdate(
      { _id: req.params.id, farmerId: req.farmer.id },
      { status: "closed", remainingAmount: 0 },
      { new: true }
    )
    return res.json({ success: true, data: loan, message: "Loan closed successfully" })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// GET loan summary
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const loans       = await Loan.find({ farmerId: req.farmer.id })
    const active      = loans.filter(l => l.status !== "closed")
    const totalDebt   = active.reduce((s, l) => s + l.principalAmount, 0)
    const totalPaid   = loans.reduce((s, l) => s + (l.totalPaid || 0), 0)
    const overdue     = active.filter(l => isOverdue(l.emiDay, l.lastPaidDate))
    const nextLoan    = active.sort((a, b) => a.emiDay - b.emiDay)[0]
    return res.json({
      success: true,
      data: {
        totalLoans: loans.length, activeLoans: active.length,
        totalDebt, totalPaid, overdueCount: overdue.length,
        nextEMI: nextLoan ? {
          bank: nextLoan.bankName, amount: nextLoan.emiAmount,
          date: calculateNextEMIDate(nextLoan.emiDay),
          overdue: isOverdue(nextLoan.emiDay, nextLoan.lastPaidDate)
        } : null
      }
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// DELETE loan
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const loan = await Loan.findOneAndDelete({ _id: req.params.id, farmerId: req.farmerId })
    if (!loan) return res.status(404).json({ success: false, message: "Loan not found" })
    return res.json({ success: true, message: "Loan deleted successfully" })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router