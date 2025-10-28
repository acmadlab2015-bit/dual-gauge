const viz = {
  render: (data, config, element) => {
    const container = element.querySelector('#chart_div');
    container.innerHTML = '';

    const val1 = data[0]?.metrics[0] ?? 0;
    const val2 = data[0]?.metrics[1] ?? 0;

    const min = config.gaugeMin ?? 0;
    const max = config.gaugeMax ?? 40;
    const unit = config.unitLabel ?? '';

    // Build color bands from config
    const bands = [];
    for (let i = 1; i <= 3; i++) {
      const bMin = config[`band${i}Min`];
      const bMax = config[`band${i}Max`];
      const bColor = config[`band${i}Color`];
      if (bMin !== undefined && bMax !== undefined && bColor) {
        bands.push({min: bMin, max: bMax, color: bColor});
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = element.offsetWidth;
    canvas.height = element.offsetHeight;
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.9;
    const r = Math.min(cx, cy) * 0.75;

    // Draw background arc
    ctx.lineWidth = 25;
    ctx.strokeStyle = '#ddd';
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0, false);
    ctx.stroke();

    // Draw bands (disconnected possible)
    bands.forEach(b => {
      const start = Math.PI * (1 - (b.min - min) / (max - min));
      const end = Math.PI * (1 - (b.max - min) / (max - min));
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, end, true);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 25;
      ctx.stroke();
    });

    const drawNeedle = (value, color, width) => {
      const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));
      const angle = Math.PI * (1 - frac);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * Math.cos(angle), cy - r * Math.sin(angle));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    // Draw two needles
    drawNeedle(val1, '#000', 3); // primary
    drawNeedle(val2, '#e91e63', 2); // secondary

    // Center text (primary value)
    ctx.fillStyle = '#222';
    ctx.font = `${Math.round(r * 0.3)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${val1.toFixed(1)} ${unit}`, cx, cy * 0.95);
  }
};

window.gviz = viz;
