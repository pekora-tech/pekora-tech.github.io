// Sprite stacking renderer.
// A "sheet" is a horizontal strip of `count` slices, each w x h px.
// Slice 0 = bottom layer. Front of the car points to +x (right) in the slice image.
class SpriteStack {
  constructor(image, w, h, count, name) {
    this.image = image; this.w = w; this.h = h; this.count = count; this.name = name || '';
    this.shadow = SpriteStack.makeShadow(image, w, h, count);
  }

  // Silhouette of the whole stack (union of all slices) filled black, used as a ground shadow.
  static makeShadow(image, w, h, count) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    for (let i = 0; i < count; i++) g.drawImage(image, i * w, 0, w, h, 0, 0, w, h);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    return c;
  }

  // Draw at screen position (x, y) = ground point, rotated by angle (rad).
  // spacing = screen pixels between layers (1 = solid look, larger = exploded view).
  draw(ctx, x, y, angle, spacing = 1, scale = 1) {
    const { w, h, count, image } = this;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.translate(Math.round(x) + 2, Math.round(y) + 2);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.drawImage(this.shadow, -w / 2, -h / 2);
    ctx.restore();

    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y - i * spacing * scale));
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      ctx.drawImage(image, i * w, 0, w, h, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }
}
