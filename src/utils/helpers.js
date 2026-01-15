export const get5thBusinessDay = (year, month) => {
  let count = 0;
  let date = new Date(year, month, 1);
  while (count < 5) {
    const dayOfWeek = date.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
    if (count < 5) date.setDate(date.getDate() + 1);
  }
  return date;
};

export const getNextPayday = (today, config) => {
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const getPaydayForMonth = (y, m) => {
    if (config.type === 'business_5') return get5thBusinessDay(y, m);
    if (config.type === 'fixed') return new Date(y, m, config.value);
    return new Date(y, m + 1, 0);
  };
  let target = getPaydayForMonth(currentYear, currentMonth);
  if (today >= target)
    target = getPaydayForMonth(currentYear, currentMonth + 1);
  return target;
};

export const getCardDueDate = (purchaseDateStr, cardConfig) => {
  const purchaseDate = new Date(purchaseDateStr);
  const closingDay = cardConfig.closingDay || 1;
  const dueDay = cardConfig.dueDay || 10;
  let targetMonth = purchaseDate.getMonth();
  let targetYear = purchaseDate.getFullYear();
  if (purchaseDate.getDate() >= closingDay) targetMonth++;
  let dueDate = new Date(targetYear, targetMonth, dueDay);
  if (dueDate < purchaseDate)
    dueDate = new Date(targetYear, targetMonth + 1, dueDay);
  return dueDate;
};

export const parseCSVLine = (text) => {
  const result = [];
  let start = 0;
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '"') {
      inQuotes = !inQuotes;
    } else if (text[i] === ',' && !inQuotes) {
      result.push(text.substring(start, i).replace(/^"|"$/g, '').trim());
      start = i + 1;
    }
  }
  result.push(text.substring(start).replace(/^"|"$/g, '').trim());
  return result;
};
