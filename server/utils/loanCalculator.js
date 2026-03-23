/**
 * Calculate EMI amount using standard formula
 * EMI = P × R × (1+R)^N / ((1+R)^N - 1)
 */
const calculateEMI = (principal, annualRate, totalMonths) => {
  if (annualRate === 0) return Math.round(principal / totalMonths)
  const R   = annualRate / 12 / 100
  const EMI = principal * R * Math.pow(1 + R, totalMonths) / (Math.pow(1 + R, totalMonths) - 1)
  return Math.round(EMI)
}

/**
 * Calculate total number of months between two dates
 */
const calculateTotalMonths = (takenDate, dueDate) => {
  const start  = new Date(takenDate)
  const end    = new Date(dueDate)
  const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  return months
}

/**
 * Calculate next EMI due date based on emiDay
 * Next EMI = next occurrence of emiDay from today
 */
const calculateNextEMIDate = (emiDay) => {
  const today  = new Date()
  const year   = today.getFullYear()
  const month  = today.getMonth()
  const day    = today.getDate()

  let nextEMI

  if (day < emiDay) {
    // EMI day not yet passed this month
    nextEMI = new Date(year, month, emiDay)
  } else {
    // EMI day already passed — next month
    nextEMI = new Date(year, month + 1, emiDay)
  }

  return nextEMI
}

/**
 * Calculate how many EMIs have been paid based on takenDate and emisPaid count
 */
const calculateEMIsPaid = (takenDate, emiDay) => {
  const start   = new Date(takenDate)
  const today   = new Date()
  const months  = (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth())
  return Math.max(0, months)
}

/**
 * Check if loan is overdue
 * Overdue = today is past emiDay of current month and EMI not marked paid
 */
const isOverdue = (emiDay, lastPaidDate) => {
  const today = new Date()
  const emiDateThisMonth = new Date(today.getFullYear(), today.getMonth(), emiDay)
  if (today > emiDateThisMonth) {
    if (!lastPaidDate) return true
    const lastPaid = new Date(lastPaidDate)
    return lastPaid < emiDateThisMonth
  }
  return false
}

module.exports = {
  calculateEMI,
  calculateTotalMonths,
  calculateNextEMIDate,
  calculateEMIsPaid,
  isOverdue
}
