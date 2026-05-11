export function statCardHtml({ title, value, icon, trend, onClick }) {
  const trendHtml = trend
    ? `<div class="stat-card__trend ${trend.direction || 'up'}">${trend.value}</div>`
    : '';
  return `
    <div class="stat-card" ${onClick ? 'style="cursor:pointer"' : ''} data-click="stat">
      <div class="stat-card__label">${icon || ''} ${title}</div>
      <div class="stat-card__value">${value}</div>
      ${trendHtml}
    </div>
  `;
}
