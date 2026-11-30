/** Rooftop Rally–inspired pickleball (browser). Small scope, cozy AAA feel. */

export type RallyInput = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  drive: boolean; // Z — hard
  dink: boolean; // X — soft
  swing: boolean; // Space / click
};

export type RallyState = {
  phase: "ready" | "play" | "point" | "over";
  message: string;
  scoreP: number;
  scoreA: number;
  serveTo: "p" | "a";
  t: number;
};

type Body = { x: number; y: number; vx: number; vy: number; r: number };

const W = 960;
const H = 540;
const COURT = { x: 80, y: 120, w: 800, h: 320 };
const NET_X = COURT.x + COURT.w / 2;
const WIN = 7;

export class RooftopRally {
  readonly w = W;
  readonly h = H;
  player: Body = { x: 220, y: 280, vx: 0, vy: 0, r: 22 };
  ai: Body = { x: 740, y: 280, vx: 0, vy: 0, r: 22 };
  ball: Body = { x: 260, y: 260, vx: 0, vy: 0, r: 10 };
  state: RallyState = {
    phase: "ready",
    message: "SPACE / 클릭으로 서브!",
    scoreP: 0,
    scoreA: 0,
    serveTo: "p",
    t: 0,
  };
  private pointTimer = 0;
  private swingCd = 0;
  private aiSwingCd = 0;
  private particles: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] =
    [];

  resetBall(to: "p" | "a") {
    this.ball.vx = 0;
    this.ball.vy = 0;
    if (to === "p") {
      this.ball.x = this.player.x + 28;
      this.ball.y = this.player.y - 8;
    } else {
      this.ball.x = this.ai.x - 28;
      this.ball.y = this.ai.y - 8;
    }
  }

  serve() {
    if (this.state.phase !== "ready" && this.state.phase !== "point") return;
    if (this.state.phase === "point" && this.pointTimer > 0) return;
    const dir = this.state.serveTo === "p" ? 1 : -1;
    this.ball.vx = dir * 420;
    this.ball.vy = -80 + Math.random() * 40;
    this.state.phase = "play";
    this.state.message = "랠리!";
  }

  private clampPlayer(b: Body, side: "p" | "a") {
    const minX = side === "p" ? COURT.x + 30 : NET_X + 40;
    const maxX = side === "p" ? NET_X - 40 : COURT.x + COURT.w - 30;
    b.x = Math.max(minX, Math.min(maxX, b.x));
    b.y = Math.max(COURT.y + 30, Math.min(COURT.y + COURT.h - 30, b.y));
  }

  private hit(from: "p" | "a", power: number) {
    const hitter = from === "p" ? this.player : this.ai;
    const dx = this.ball.x - hitter.x;
    const dy = this.ball.y - hitter.y;
    const dist = Math.hypot(dx, dy);
    if (dist > hitter.r + this.ball.r + 36) return false;
    const aimY = (Math.random() - 0.5) * 0.55;
    const dir = from === "p" ? 1 : -1;
    const speed = 380 + power * 320;
    this.ball.vx = dir * speed;
    this.ball.vy = aimY * speed * 0.55 + dy * 2.2;
    this.burst(this.ball.x, this.ball.y, from === "p" ? "#F4A261" : "#5EC4D6");
    return true;
  }

  private burst(x: number, y: number, c: string) {
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 220,
        vy: (Math.random() - 0.5) * 220,
        life: 0.35 + Math.random() * 0.25,
        c,
      });
    }
  }

  private score(who: "p" | "a") {
    if (who === "p") this.state.scoreP += 1;
    else this.state.scoreA += 1;
    this.state.serveTo = who;
    this.state.phase = "point";
    this.pointTimer = 1.1;
    this.state.message = who === "p" ? "포인트! 🎉" : "상대 포인트…";
    this.resetBall(who);
    if (this.state.scoreP >= WIN || this.state.scoreA >= WIN) {
      this.state.phase = "over";
      this.state.message =
        this.state.scoreP > this.state.scoreA
          ? "승리! 모두함께걸어요 🍃"
          : "패배… 다시 SPACE!";
    }
  }

  update(dt: number, input: RallyInput) {
    this.state.t += dt;
    this.swingCd = Math.max(0, this.swingCd - dt);
    this.aiSwingCd = Math.max(0, this.aiSwingCd - dt);

    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (this.state.phase === "over") {
      if (input.swing) {
        this.state.scoreP = 0;
        this.state.scoreA = 0;
        this.state.phase = "ready";
        this.state.serveTo = "p";
        this.state.message = "SPACE / 클릭으로 서브!";
        this.resetBall("p");
      }
      return;
    }

    if (this.state.phase === "point") {
      this.pointTimer -= dt;
      if (this.pointTimer <= 0) {
        this.state.phase = "ready";
        this.state.message = "SPACE / 클릭으로 서브!";
      }
      return;
    }

    // player move
    const spd = 260;
    this.player.vx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    this.player.vy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const plen = Math.hypot(this.player.vx, this.player.vy) || 1;
    this.player.x += (this.player.vx / plen) * spd * dt;
    this.player.y += (this.player.vy / plen) * spd * dt;
    this.clampPlayer(this.player, "p");

    // AI tracks ball on its side
    const targetY = this.ball.y + (Math.sin(this.state.t * 2) * 8);
    const targetX = Math.min(
      COURT.x + COURT.w - 50,
      Math.max(NET_X + 50, this.ball.x + 40),
    );
    this.ai.x += (targetX - this.ai.x) * Math.min(1, 3.2 * dt);
    this.ai.y += (targetY - this.ai.y) * Math.min(1, 3.4 * dt);
    this.clampPlayer(this.ai, "a");

    if (this.state.phase === "ready") {
      this.resetBall(this.state.serveTo);
      if (input.swing) this.serve();
      // AI auto-serve sometimes
      if (this.state.serveTo === "a" && Math.random() < dt * 0.55) this.serve();
      return;
    }

    // ball physics
    this.ball.x += this.ball.vx * dt;
    this.ball.y += this.ball.vy * dt;
    this.ball.vy += 120 * dt; // soft gravity
    // friction
    this.ball.vx *= 1 - 0.08 * dt;
    this.ball.vy *= 1 - 0.08 * dt;

    // bounce court top/bottom
    if (this.ball.y < COURT.y + this.ball.r) {
      this.ball.y = COURT.y + this.ball.r;
      this.ball.vy *= -0.82;
    }
    if (this.ball.y > COURT.y + COURT.h - this.ball.r) {
      this.ball.y = COURT.y + COURT.h - this.ball.r;
      this.ball.vy *= -0.82;
    }

    // net touch — slow & lift a bit
    if (
      Math.abs(this.ball.x - NET_X) < 8 &&
      this.ball.y > COURT.y + 40 &&
      this.ball.y < COURT.y + COURT.h - 20
    ) {
      this.ball.vx *= -0.35;
      this.ball.vy -= 40;
      this.ball.x += this.ball.vx > 0 ? 10 : -10;
    }

    // out left/right → score
    if (this.ball.x < COURT.x - 20) this.score("a");
    if (this.ball.x > COURT.x + COURT.w + 20) this.score("p");

    // swings
    if (input.swing && this.swingCd <= 0) {
      const power = input.drive ? 1 : input.dink ? 0.25 : 0.65;
      if (this.hit("p", power)) this.swingCd = 0.28;
    }

    // AI swing when ball near
    const adx = this.ball.x - this.ai.x;
    const ady = this.ball.y - this.ai.y;
    if (
      this.aiSwingCd <= 0 &&
      this.ball.vx < 0 &&
      Math.hypot(adx, ady) < 70 &&
      this.ball.x > NET_X
    ) {
      const power = Math.random() > 0.7 ? 0.95 : 0.55;
      if (this.hit("a", power)) this.aiSwingCd = 0.34;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    const { w, h } = this;
    // sky sunset
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#5B8DEF");
    sky.addColorStop(0.45, "#F4A261");
    sky.addColorStop(1, "#C48A5A");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // sun
    ctx.beginPath();
    ctx.arc(820, 90, 46, 0, Math.PI * 2);
    ctx.fillStyle = "#FFE08A";
    ctx.fill();
    ctx.shadowColor = "rgba(255,224,138,0.55)";
    ctx.shadowBlur = 30;
    ctx.fill();
    ctx.shadowBlur = 0;

    // city silhouette
    ctx.fillStyle = "rgba(62,44,34,0.35)";
    for (let i = 0; i < 14; i++) {
      const bx = i * 70 - 10;
      const bh = 40 + ((i * 37) % 90);
      ctx.fillRect(bx, 95 - bh * 0.15, 54, bh);
    }

    // rooftop deck
    roundRect(ctx, 40, 100, w - 80, h - 130, 28);
    ctx.fillStyle = "#E8D5B5";
    ctx.fill();
    ctx.strokeStyle = "rgba(62,44,34,0.2)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // string lights
    ctx.strokeStyle = "rgba(255,224,138,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 118);
    for (let x = 60; x < w - 60; x += 40) {
      ctx.quadraticCurveTo(x + 20, 132 + (x % 80 === 0 ? 8 : 0), x + 40, 118);
    }
    ctx.stroke();
    for (let x = 80; x < w - 60; x += 40) {
      ctx.beginPath();
      ctx.arc(x, 124, 4, 0, Math.PI * 2);
      ctx.fillStyle = x % 80 === 0 ? "#FFE08A" : "#F5C6D0";
      ctx.fill();
    }

    // court
    roundRect(ctx, COURT.x, COURT.y, COURT.w, COURT.h, 18);
    ctx.fillStyle = "#2A9D8F";
    ctx.fill();
    ctx.fillStyle = "#E76F51";
    ctx.fillRect(COURT.x, COURT.y, 18, COURT.h);
    ctx.fillRect(COURT.x + COURT.w - 18, COURT.y, 18, COURT.h);

    // kitchen / lines
    ctx.strokeStyle = "rgba(255,253,245,0.85)";
    ctx.lineWidth = 3;
    ctx.strokeRect(COURT.x + 18, COURT.y + 12, COURT.w - 36, COURT.h - 24);
    ctx.beginPath();
    ctx.moveTo(NET_X, COURT.y + 12);
    ctx.lineTo(NET_X, COURT.y + COURT.h - 12);
    ctx.stroke();
    // NVZ lines
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(NET_X - 70, COURT.y + 12);
    ctx.lineTo(NET_X - 70, COURT.y + COURT.h - 12);
    ctx.moveTo(NET_X + 70, COURT.y + 12);
    ctx.lineTo(NET_X + 70, COURT.y + COURT.h - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // net mesh
    ctx.fillStyle = "rgba(255,253,245,0.55)";
    ctx.fillRect(NET_X - 4, COURT.y + 50, 8, COURT.h - 80);
    ctx.strokeStyle = "rgba(62,44,34,0.35)";
    ctx.strokeRect(NET_X - 4, COURT.y + 50, 8, COURT.h - 80);

    // plants
    drawPot(ctx, 55, 380);
    drawPot(ctx, w - 85, 380);
    drawPot(ctx, 100, 150);
    drawPot(ctx, w - 130, 150);

    // water tower
    ctx.fillStyle = "#8B5A3C";
    ctx.fillRect(70, 70, 16, 50);
    ctx.beginPath();
    ctx.arc(78, 68, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#C48A5A";
    ctx.fill();

    // players (chibi)
    drawChibi(ctx, this.player.x, this.player.y, "#88C057", true);
    drawChibi(ctx, this.ai.x, this.ai.y, "#5EC4D6", false);

    // ball
    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF9E8";
    ctx.fill();
    ctx.strokeStyle = "#3E2C22";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(this.ball.x - 2, this.ball.y - 2, 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fill();

    // particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // HUD scoreboard
    roundRect(ctx, w / 2 - 160, 18, 320, 58, 999);
    ctx.fillStyle = "rgba(255,253,245,0.95)";
    ctx.fill();
    ctx.strokeStyle = "#FFFDF5";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#5C4033";
    ctx.font = "700 28px Fredoka, DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `${this.state.scoreP}  —  ${this.state.scoreA}`,
      w / 2,
      56,
    );

    // brand
    ctx.textAlign = "left";
    ctx.font = "700 16px Fredoka, sans-serif";
    ctx.fillStyle = "rgba(255,253,245,0.95)";
    ctx.fillText("모두의 하이킹", 48, 40);
    ctx.font = "500 13px Fredoka, sans-serif";
    ctx.fillText("옥상 랠리", 48, 58);

    // message
    roundRect(ctx, w / 2 - 200, h - 58, 400, 40, 999);
    ctx.fillStyle = "rgba(255,253,245,0.94)";
    ctx.fill();
    ctx.fillStyle = "#5C4033";
    ctx.font = "600 16px DM Sans, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(this.state.message, w / 2, h - 32);

    // controls hint
    ctx.textAlign = "right";
    ctx.font = "500 12px DM Sans, sans-serif";
    ctx.fillStyle = "rgba(255,253,245,0.85)";
    ctx.fillText("←→↑↓ 이동 · SPACE 스윙 · Z 드라이브 · X 딩크", w - 40, h - 18);
    ctx.textAlign = "left";
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawPot(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = "#C48A5A";
  ctx.fillRect(x + 6, y + 18, 24, 18);
  ctx.beginPath();
  ctx.arc(x + 18, y + 12, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#88C057";
  ctx.fill();
}

function drawChibi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shirt: string,
  faceRight: boolean,
) {
  // shadow
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 18, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(62,44,34,0.18)";
  ctx.fill();
  // body
  roundRect(ctx, x - 14, y - 6, 28, 30, 10);
  ctx.fillStyle = shirt;
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(x, y - 18, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#FFE0C2";
  ctx.fill();
  ctx.strokeStyle = "rgba(62,44,34,0.2)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // eyes
  ctx.fillStyle = "#3E2C22";
  ctx.beginPath();
  ctx.arc(x - 5, y - 19, 2.2, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 19, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // paddle
  const px = faceRight ? x + 22 : x - 22;
  ctx.save();
  ctx.translate(px, y);
  ctx.rotate(faceRight ? -0.4 : 0.4);
  roundRect(ctx, -6, -22, 14, 28, 6);
  ctx.fillStyle = "#F4A261";
  ctx.fill();
  ctx.fillStyle = "#8B5A3C";
  ctx.fillRect(-2, 6, 6, 14);
  ctx.restore();
}
