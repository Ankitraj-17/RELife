import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TimerService } from '../../core/services/timer.service';
import { AuthService } from '../../core/services/auth.service';
import { ReviewService } from '../../core/services/review.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="chrono-page">
      <!-- Global Sticky Header -->
      <header class="chrono-nav">
        <div class="nav-container">
          <div class="nav-brand">
            <div class="chrono-logo-icon">
              <span class="logo-dot"></span>
              <span class="logo-dot"></span>
              <span class="logo-dot"></span>
              <span class="logo-dot"></span>
            </div>
            <span class="chrono-logo-text">RELife</span>
          </div>

          <nav class="nav-links">
            <a href="#features" class="nav-item">Features</a>
            <a href="#solutions" class="nav-item">Solutions</a>
            <a href="#reviews" class="nav-item">Reviews</a>
            <a href="#pricing" class="nav-item">Pricing</a>
          </nav>

          <div class="nav-actions">
            <a routerLink="/login" class="nav-link-signin">Sign in</a>
            <a routerLink="/onboarding" class="btn-demo-pill">Get demo</a>
          </div>
        </div>
      </header>

      <!-- HERO SECTION -->
      <section class="hero-section">
        <!-- Floating 3D Tactile Cards (Exact Outcrowd Layout) -->
        <!-- Top Left: Yellow Sticky Note + Blue Checkbox Tile -->
        <div class="floating-item float-sticky">
          <div class="sticky-note">
            <div class="pin"></div>
            <p>Take notes to keep track of crucial details, and accomplish more tasks with ease.</p>
          </div>
          <div class="tactile-tile blue-check">
            <span class="material-symbols-outlined check-icon">check</span>
          </div>
        </div>

        <!-- Top Right: Reminders Card -->
        <div class="floating-item float-reminders">
          <div class="reminders-card">
            <div class="rem-header">
              <div class="rem-title">Reminders</div>
              <div class="tactile-icon-circle">
                <span class="material-symbols-outlined">timer</span>
              </div>
            </div>
            <div class="rem-body">
              <div class="rem-meeting">Today's Meeting</div>
              <div class="rem-desc">Call with marketing team</div>
              <div class="rem-time-pill">
                <span class="time-label">Time:</span>
                <span class="time-val">15:00 - 15:45</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Left: Today's Tasks Progress Card -->
        <div class="floating-item float-tasks">
          <div class="tasks-card">
            <div class="tasks-header">Today's tasks</div>
            <div class="task-row">
              <div class="task-bar-meta">
                <span class="task-name">New ideas for campaign</span>
                <span class="task-due">Due: 11</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: 50%"></div>
              </div>
              <div class="task-footer">
                <div class="avatar-sm avatar-amber">JD</div>
                <span class="task-pct">50%</span>
              </div>
            </div>
            <div class="task-row">
              <div class="task-bar-meta">
                <span class="task-name">Design PPT #4</span>
                <span class="task-due">Due: 12</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: 75%"></div>
              </div>
              <div class="task-footer">
                <div class="avatar-sm avatar-blue">AK</div>
                <span class="task-pct">75%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Right: 100+ Integrations Tile Card -->
        <div class="floating-item float-integrations">
          <div class="integrations-card">
            <div class="int-label">100+ Integrations</div>
            <div class="int-icons-grid">
              <div class="int-tile gmail">
                <span class="material-symbols-outlined">mail</span>
              </div>
              <div class="int-tile slack">
                <span class="material-symbols-outlined">forum</span>
              </div>
              <div class="int-tile gcal">
                <span class="material-symbols-outlined">calendar_month</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Hero Center Content -->
        <div class="hero-content">
          <div class="center-dice-icon">
            <div class="dice-dot"></div>
            <div class="dice-dot"></div>
            <div class="dice-dot"></div>
            <div class="dice-dot"></div>
          </div>

          <h1 class="hero-title">
            Think, plan, and track<br>
            <span class="hero-subtitle">all in one place</span>
          </h1>

          <p class="hero-desc">
            Efficiently manage your tasks and boost productivity.
          </p>

          <div class="hero-buttons">
            <a routerLink="/onboarding" class="btn btn-primary btn-lg hero-cta-btn">
              <span>Get free demo</span>
            </a>
          </div>
        </div>
      </section>

      <!-- SOLUTIONS SECTION (Solve your team's biggest challenges) -->
      <section id="solutions" class="solutions-section">
        <div class="section-badge-wrapper">
          <span class="section-pill-badge">Solutions</span>
        </div>
        <h2 class="section-headline">Solve your team's<br>biggest challenges</h2>

        <!-- 3 Feature Bullets -->
        <div class="solutions-grid">
          <div class="sol-item">
            <div class="sol-icon-diamond">
              <span class="material-symbols-outlined">diamond</span>
            </div>
            <p class="sol-text">Ensure your team is always on the same page with real-time sharing and transparent updates.</p>
          </div>
          <div class="sol-item">
            <div class="sol-icon-diamond">
              <span class="material-symbols-outlined">tune</span>
            </div>
            <p class="sol-text">Prioritize and manage tasks effectively so your team can focus on what matters most.</p>
          </div>
          <div class="sol-item">
            <div class="sol-icon-diamond">
              <span class="material-symbols-outlined">group</span>
            </div>
            <p class="sol-text">Never lose track of accountability without the need for constant check-ins.</p>
          </div>
        </div>

        <!-- Live Amanda Dashboard Preview inside Big Blue Frame -->
        <div class="blue-frame-container">
          <!-- Floating Decorative Tiles -->
          <div class="decor-tile tile-20">20</div>
          <div class="decor-tile tile-check">
            <span class="material-symbols-outlined">check</span>
          </div>

          <!-- Real Inner White Dashboard Shell -->
          <div class="inner-dashboard-mockup">
            <!-- Mock Sidebar -->
            <aside class="mock-sidebar">
              <div class="mock-brand">
                <div class="chrono-logo-icon sm">
                  <span class="logo-dot"></span>
                  <span class="logo-dot"></span>
                  <span class="logo-dot"></span>
                  <span class="logo-dot"></span>
                </div>
                <span>RELife</span>
              </div>
              <div class="mock-search">
                <span class="material-symbols-outlined">search</span>
                <span>Search</span>
              </div>
              <nav class="mock-nav">
                <div class="mock-nav-item active"><span class="material-symbols-outlined">home</span> Home</div>
                <div class="mock-nav-item"><span class="material-symbols-outlined">check_circle</span> My Tasks</div>
                <div class="mock-nav-item"><span class="material-symbols-outlined">inbox</span> Inbox</div>
                <div class="mock-nav-item"><span class="material-symbols-outlined">insights</span> Reporting</div>
                <div class="mock-nav-item"><span class="material-symbols-outlined">folder</span> Portfolios</div>
                <div class="mock-nav-item"><span class="material-symbols-outlined">flag</span> Goals</div>
              </nav>
            </aside>

            <!-- Mock Dashboard Body -->
            <div class="mock-body">
              <div class="mock-header">
                <div>
                  <div class="mock-date">Monday, September 20</div>
                  <h3 class="mock-greeting">Good morning, Amanda</h3>
                </div>
                <div class="mock-avatar-chip">
                  <div class="avatar-sm">A</div>
                </div>
              </div>

              <div class="mock-dashboard-grid">
                <!-- To Do List -->
                <div class="mock-card mock-todo-card">
                  <div class="mock-card-head">
                    <span class="material-symbols-outlined card-head-icon">checklist</span>
                    <span class="card-head-title">To do list</span>
                  </div>
                  <div class="mock-task-list">
                    <div class="mock-task-item checked">
                      <span class="checkbox-circle checked"><span class="material-symbols-outlined">check</span></span>
                      <span class="task-title-line done">Finalize wireframes for onboarding</span>
                    </div>
                    <div class="mock-task-item">
                      <span class="checkbox-circle"></span>
                      <span class="task-title-line">Review team velocity & sprint burndown</span>
                    </div>
                    <div class="mock-task-item">
                      <span class="checkbox-circle"></span>
                      <span class="task-title-line">Sync with lead design on component tokens</span>
                    </div>
                    <div class="mock-task-item">
                      <span class="checkbox-circle"></span>
                      <span class="task-title-line">Publish client deliverables & release notes</span>
                    </div>
                  </div>
                </div>

                <!-- Live Stopwatch Focus Card -->
                <div class="mock-card mock-timer-card">
                  <div class="mock-card-head">
                    <span class="card-head-title">Time tracker</span>
                    <span class="live-dot-pulse"></span>
                  </div>
                  <div class="timer-display-box">
                    <div class="circular-timer-ring">
                      <svg viewBox="0 0 100 100" class="ring-svg">
                        <circle cx="50" cy="50" r="42" class="ring-bg"></circle>
                        <circle cx="50" cy="50" r="42" class="ring-prog"></circle>
                      </svg>
                      <div class="ring-inner-digits">
                        <span class="big-digits">{{ timer.formattedTime() }}</span>
                        <span class="sub-label">DEEP FOCUS</span>
                      </div>
                    </div>
                    <div class="timer-controls">
                      <button class="btn-play-pause" (click)="timer.toggle()" [title]="timer.isRunning() ? 'Pause' : 'Start Focus Timer'">
                        <span class="material-symbols-outlined">{{ timer.isRunning() ? 'pause' : 'play_arrow' }}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Activity donut & metrics -->
                <div class="mock-card mock-activity-card">
                  <div class="mock-card-head">
                    <span class="card-head-title">Activity</span>
                    <span class="badge-subtle">This week</span>
                  </div>
                  <div class="activity-content">
                    <div class="hours-spent">
                      <span class="hrs-val">29</span><span class="hrs-unit">h 45m</span>
                      <span class="hrs-lbl">Total logged focus</span>
                    </div>
                    <div class="mini-bar-strip">
                      <div class="bar-col"><div class="bar-fill" style="height: 60%"></div><span class="day-lbl">M</span></div>
                      <div class="bar-col"><div class="bar-fill" style="height: 85%"></div><span class="day-lbl">T</span></div>
                      <div class="bar-col"><div class="bar-fill" style="height: 45%"></div><span class="day-lbl">W</span></div>
                      <div class="bar-col"><div class="bar-fill" style="height: 95%"></div><span class="day-lbl">T</span></div>
                      <div class="bar-col"><div class="bar-fill" style="height: 70%"></div><span class="day-lbl">F</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FEATURES SECTION (Keep everything in one place) -->
      <section id="features" class="features-section">
        <div class="section-badge-wrapper">
          <span class="section-pill-badge">Features</span>
        </div>
        <h2 class="section-headline">Keep everything in one place</h2>
        <p class="section-subhead">Forget complex project management tools</p>

        <!-- Bento Grid of 4 Cards -->
        <div class="bento-grid">
          <!-- Card 1: Seamless Collaboration -->
          <div class="bento-card card-collab">
            <div class="bento-preview-top">
              <div class="mini-task-card">
                <div class="mt-line"><span class="material-symbols-outlined check-sm">check_circle</span> Updating wireframes</div>
                <div class="mt-line"><span class="material-symbols-outlined check-sm">check_circle</span> Sync with stakeholders</div>
                <div class="mt-avatars">
                  <span class="avatar-mini a1">JD</span>
                  <span class="avatar-mini a2">SK</span>
                  <span class="avatar-mini a3">AM</span>
                </div>
              </div>
            </div>
            <div class="bento-info">
              <h3 class="bento-title">Seamless Collaboration</h3>
              <p class="bento-desc">Work together with your team effortlessly by sharing tasks, and status updates in real-time.</p>
            </div>
          </div>

          <!-- Card 2: Time Management Tools -->
          <div class="bento-card card-timemgmt">
            <div class="bento-preview-top flex-row">
              <div class="mini-chart-card">
                <div class="mc-bars">
                  <div class="mc-bar" style="height: 40%"></div>
                  <div class="mc-bar" style="height: 70%"></div>
                  <div class="mc-bar active" style="height: 90%"></div>
                  <div class="mc-bar" style="height: 60%"></div>
                </div>
              </div>
              <div class="mini-gauge-card">
                <div class="gauge-circle">
                  <span class="gauge-pct">76%</span>
                </div>
                <span class="gauge-lbl">Task workload</span>
              </div>
            </div>
            <div class="bento-info">
              <h3 class="bento-title">Time Management Tools</h3>
              <p class="bento-desc">Optimize your team's efficiency with tools for time tracking, reminders, and schedules.</p>
            </div>
          </div>

          <!-- Card 3: Advanced Task Tracking -->
          <div class="bento-card card-tracking">
            <div class="bento-preview-top">
              <div class="status-tags-strip">
                <span class="status-tag in-prog">In Progress</span>
                <span class="status-tag review">Review</span>
                <span class="status-tag completed">Completed</span>
              </div>
              <div class="mini-timeline-bar">
                <div class="tb-seg orange"></div>
                <div class="tb-seg blue"></div>
                <div class="tb-seg green"></div>
              </div>
            </div>
            <div class="bento-info">
              <div class="bento-badge-icon orange">
                <span class="material-symbols-outlined">fast_forward</span>
              </div>
              <h3 class="bento-title">Advanced Task Tracking</h3>
              <p class="bento-desc">Easily track progress of your team's tasks with clear status markers.</p>
            </div>
          </div>

          <!-- Card 4: Customizable Workspaces -->
          <div class="bento-card card-workspace">
            <div class="bento-preview-top">
              <div class="mini-yellow-timer">
                <span class="yt-digits">04:21</span>
                <div class="yt-dot-active"></div>
              </div>
            </div>
            <div class="bento-info">
              <h3 class="bento-title">Customizable Workspaces</h3>
              <p class="bento-desc">Tailor your workspace to match your workflow with custom views and templates.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- INTEGRATIONS SECTION -->
      <section id="integrations" class="integrations-section">
        <div class="section-badge-wrapper">
          <span class="section-pill-badge">Integrations</span>
        </div>
        <h2 class="section-headline">Connect integrations<br>you use every day</h2>

        <div class="integrations-flow-wrapper">
          <!-- Central Dice Node -->
          <div class="hub-center-node">
            <div class="center-dice-icon">
              <div class="dice-dot"></div>
              <div class="dice-dot"></div>
              <div class="dice-dot"></div>
              <div class="dice-dot"></div>
            </div>
          </div>

          <!-- Grid of Connected Integration Tiles -->
          <div class="integrations-cloud">
            <div class="int-app-tile"><span class="app-icon drive material-symbols-outlined">folder</span><span class="app-name">Google Drive</span></div>
            <div class="int-app-tile"><span class="app-icon adobe material-symbols-outlined">palette</span><span class="app-name">Creative Cloud</span></div>
            <div class="int-app-tile"><span class="app-icon trello material-symbols-outlined">view_kanban</span><span class="app-name">Trello</span></div>
            <div class="int-app-tile"><span class="app-icon gmail material-symbols-outlined">mail</span><span class="app-name">Gmail</span></div>
            <div class="int-app-tile"><span class="app-icon figma material-symbols-outlined">design_services</span><span class="app-name">Figma</span></div>
            <div class="int-app-tile"><span class="app-icon office material-symbols-outlined">work</span><span class="app-name">Office 365</span></div>
            <div class="int-app-tile"><span class="app-icon slack material-symbols-outlined">forum</span><span class="app-name">Slack</span></div>
            <div class="int-app-tile"><span class="app-icon linear material-symbols-outlined">insights</span><span class="app-name">Linear</span></div>
            <div class="int-app-tile"><span class="app-icon salesforce material-symbols-outlined">cloud</span><span class="app-name">Salesforce</span></div>
            <div class="int-app-tile"><span class="app-icon asana material-symbols-outlined">check_circle</span><span class="app-name">Asana</span></div>
            <div class="int-app-tile"><span class="app-icon hubspot material-symbols-outlined">hub</span><span class="app-name">HubSpot</span></div>
            <div class="int-app-tile"><span class="app-icon notion material-symbols-outlined">edit_note</span><span class="app-name">Notion</span></div>
            <div class="int-app-tile"><span class="app-icon gcal material-symbols-outlined">calendar_month</span><span class="app-name">Google Calendar</span></div>
            <div class="int-app-tile"><span class="app-icon github material-symbols-outlined">code</span><span class="app-name">GitHub</span></div>
          </div>
        </div>
      </section>

      <!-- REVIEWS SECTION -->
      <section id="reviews" class="reviews-section">
        <div class="section-badge-wrapper">
          <span class="section-pill-badge">Community</span>
        </div>
        <h2 class="section-headline">Verified User Reviews</h2>
        <p class="section-subheadline">
          Real feedback from individuals building deliberate habits and high-leverage workflows.
        </p>

        <div class="reviews-actions-bar" *ngIf="reviewService.reviews().length > 0">
          <button class="btn btn-write-review" (click)="handleWriteReviewClick()">
            <span class="material-symbols-outlined">rate_review</span>
            Write a Review
          </button>
        </div>

        <!-- Auth Gate Modal -->
        <div class="review-modal-backdrop" *ngIf="showAuthModal" (click)="closeAuthModal($event)">
          <div class="review-modal-card auth-gate-card" (click)="$event.stopPropagation()">
            <div class="modal-head">
              <div class="modal-title-wrap">
                <span class="modal-pill">Verified Reviews</span>
                <h3 class="modal-title">Sign In Required</h3>
              </div>
              <button class="btn-icon-close" (click)="showAuthModal = false" aria-label="Close modal">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>

            <div class="auth-gate-body">
              <div class="auth-gate-icon">
                <span class="material-symbols-outlined">verified_user</span>
              </div>
              <p class="auth-gate-desc">
                To guarantee 100% authentic community feedback, reviews can only be posted by verified RELife members from inside their personal workspace.
              </p>
              <div class="auth-gate-points">
                <div class="gate-point">
                  <span class="material-symbols-outlined point-ico">check_circle</span>
                  <span>Post and manage your review directly from inside your workspace</span>
                </div>
                <div class="gate-point">
                  <span class="material-symbols-outlined point-ico">check_circle</span>
                  <span>Edit or update your feedback at any time</span>
                </div>
                <div class="gate-point">
                  <span class="material-symbols-outlined point-ico">check_circle</span>
                  <span>Strict verification prevents fake reviews and spam</span>
                </div>
              </div>
            </div>

            <div class="auth-gate-actions">
              <a routerLink="/login" class="btn btn-primary btn-block-action">Sign In to Review</a>
              <a routerLink="/onboarding" class="btn btn-ghost btn-block-action">Create Account</a>
            </div>
          </div>
        </div>

        <!-- Reviews Grid -->
        <div class="reviews-grid" *ngIf="reviewService.reviews().length > 0">
          <div class="review-card" *ngFor="let r of reviewService.reviews()">
            <div class="review-card-top">
              <div class="review-stars-row">
                <svg *ngFor="let s of [1,2,3,4,5]" 
                     viewBox="0 0 24 24" 
                     class="card-star-svg" 
                     [class.filled]="s <= r.rating">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
              </div>
              <span class="review-date">{{ r.date }}</span>
            </div>

            <p class="review-quote">"{{ r.comment }}"</p>

            <div class="review-author-row">
              <div class="review-avatar">
                {{ getInitials(r.userName) }}
              </div>
              <div class="author-details">
                <span class="author-name">{{ r.userName }}</span>
                <span class="author-role">{{ r.role || 'Verified Member' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div class="reviews-empty-state" *ngIf="reviewService.reviews().length === 0">
          <div class="empty-icon-circle">
            <span class="material-symbols-outlined">rate_review</span>
          </div>
          <h3 class="empty-title">No reviews yet</h3>
          <p class="empty-desc">Sign in to your workspace to be the first member to share your review.</p>
          <button class="btn btn-write-review" (click)="handleWriteReviewClick()">
            <span class="material-symbols-outlined">rate_review</span>
            Write a Review
          </button>
        </div>
      </section>

      <!-- PRICING SECTION -->
      <section id="pricing" class="pricing-section">
        <div class="section-badge-wrapper">
          <span class="section-pill-badge">Pricing</span>
        </div>
        <h2 class="section-headline">Simple pricing plans</h2>

        <div class="pricing-cards-grid">
          <!-- Basic Plan -->
          <div class="price-card">
            <div class="p-tier-name">Basic plan</div>
            <div class="p-tier-sub">Perfect for individuals</div>
            <div class="p-amount-row">
              <span class="p-currency">$</span>
              <span class="p-val">5</span>
              <span class="p-per">/mo</span>
            </div>
            <a routerLink="/onboarding" class="btn btn-primary btn-block">Get started</a>
            <ul class="p-features-list">
              <li><span class="material-symbols-outlined check-icon">check</span> All product features</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited lists & tasks</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Priority support</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited tasks</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited file storage</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited projects</li>
            </ul>
          </div>

          <!-- Pro Plan (FEATURED IN ELECTRIC BLUE) -->
          <div class="price-card pro-card-featured">
            <div class="pro-3d-bolt"><span class="material-symbols-outlined">bolt</span></div>
            <div class="pro-badge-pill">Best choice</div>
            <div class="p-tier-name text-white">Pro plan</div>
            <div class="p-tier-sub text-white-80">Ideal for small teams</div>
            <div class="p-amount-row text-white">
              <span class="p-currency">$</span>
              <span class="p-val">9</span>
              <span class="p-per">/mo</span>
            </div>
            <a routerLink="/onboarding" class="btn btn-white btn-block">Get started</a>
            <ul class="p-features-list text-white">
              <li><span class="material-symbols-outlined check-icon text-white">check</span> All product features</li>
              <li><span class="material-symbols-outlined check-icon text-white">check</span> Unlimited lists & tasks</li>
              <li><span class="material-symbols-outlined check-icon text-white">check</span> Priority support</li>
              <li><span class="material-symbols-outlined check-icon text-white">check</span> Unlimited tasks</li>
              <li><span class="material-symbols-outlined check-icon text-white">check</span> Unlimited file storage</li>
              <li><span class="material-symbols-outlined check-icon text-white">check</span> Unlimited projects</li>
            </ul>
          </div>

          <!-- Advanced Plan -->
          <div class="price-card">
            <div class="p-tier-name">Advanced plan</div>
            <div class="p-tier-sub">Best for large organizations</div>
            <div class="p-amount-row">
              <span class="p-currency">$</span>
              <span class="p-val">15</span>
              <span class="p-per">/mo</span>
            </div>
            <a routerLink="/onboarding" class="btn btn-primary btn-block">Get started</a>
            <ul class="p-features-list">
              <li><span class="material-symbols-outlined check-icon">check</span> All product features</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited lists & tasks</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Priority support</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited tasks</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited file storage</li>
              <li><span class="material-symbols-outlined check-icon">check</span> Unlimited projects</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- FOOTER SECTION (Scattered Tactile 3D Icons & Links) -->
      <footer class="chrono-footer">
        <div class="footer-card">
          <div class="footer-top-row">
            <div class="footer-brand-col">
              <div class="nav-brand">
                <div class="chrono-logo-icon">
                  <span class="logo-dot"></span>
                  <span class="logo-dot"></span>
                  <span class="logo-dot"></span>
                  <span class="logo-dot"></span>
                </div>
                <span class="chrono-logo-text">RELife</span>
              </div>
              <h3 class="footer-slogan">Stay organized and<br>boost your productivity</h3>
            </div>

            <div class="footer-links-cols">
              <div class="links-col">
                <a href="#solutions">About Us</a>
                <a href="#features">Contact</a>
                <a href="#features">What's New</a>
                <a href="#features">Careers</a>
              </div>
              <div class="links-col">
                <a href="#features">Product</a>
                <a href="#solutions">Solutions</a>
                <a href="#integrations">Integrations</a>
                <a href="#pricing">Price</a>
              </div>
            </div>
          </div>

          <!-- Scattered Tactile Icons Strip -->
          <div class="scattered-icons-container">
            <div class="scat-icon"><span class="material-symbols-outlined">chat_bubble</span></div>
            <div class="scat-icon icon-20">20</div>
            <div class="scat-icon"><span class="material-symbols-outlined">check_circle</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">schedule</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">flag</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">hourglass_empty</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">calendar_today</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">timer</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">lightbulb</span></div>
            <div class="scat-icon"><span class="material-symbols-outlined">fast_forward</span></div>
          </div>

          <div class="footer-bottom-row">
            <span class="copyright">© 2026 RELife. All rights reserved.</span>
            <div class="legal-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    /* ============================================================
       ChronoTask Light & Airy Exact Dribbble Implementation
       ============================================================ */
    .chrono-page {
      background-color: #fafafa;
      color: #111827;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      overflow-x: hidden;
      min-height: 100vh;
    }

    /* Navigation Bar */
    .chrono-nav {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(250, 250, 250, 0.88);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid #f0f0f0;
      padding: 1rem 2rem;
    }
    .nav-container {
      max-width: 1240px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      cursor: pointer;
    }
    .chrono-logo-icon {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px;
      width: 22px;
      height: 22px;
      padding: 2px;
    }
    .chrono-logo-icon.sm {
      width: 18px;
      height: 18px;
      gap: 2px;
    }
    .logo-dot {
      background-color: #111827;
      border-radius: 50%;
      width: 100%;
      height: 100%;
    }
    .chrono-logo-text {
      font-size: 1.15rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #111827;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 2rem;
    }
    .nav-item {
      font-size: 0.875rem;
      font-weight: 500;
      color: #4b5563;
      transition: color 0.15s;
    }
    .nav-item:hover {
      color: #111827;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .nav-link-signin {
      font-size: 0.875rem;
      font-weight: 600;
      color: #111827;
    }
    .btn-demo-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.55rem 1.25rem;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 600;
      color: #111827;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      transition: all 0.15s;
    }
    .btn-demo-pill:hover {
      background: #f9fafb;
      border-color: #d1d5db;
      transform: translateY(-1px);
    }

    /* HERO SECTION */
    .hero-section {
      position: relative;
      max-width: 1240px;
      margin: 0 auto;
      padding: 6rem 1.5rem 8rem;
      text-align: center;
      min-height: 580px;
    }
    .center-dice-icon {
      display: inline-grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      width: 44px;
      height: 44px;
      background: #ffffff;
      padding: 10px;
      border-radius: 12px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.02);
      border: 1px solid #f0f0f0;
      margin-bottom: 2rem;
    }
    .dice-dot {
      background-color: #111827;
      border-radius: 50%;
      width: 100%;
      height: 100%;
    }
    .hero-title {
      font-size: 3.8rem;
      line-height: 1.15;
      font-weight: 800;
      letter-spacing: -0.035em;
      color: #111827;
      margin-bottom: 1.25rem;
    }
    .hero-subtitle {
      color: #6b7280;
      font-weight: 700;
    }
    .hero-desc {
      font-size: 1.125rem;
      color: #6b7280;
      max-width: 520px;
      margin: 0 auto 2.25rem;
    }
    .hero-cta-btn {
      padding: 0.85rem 2.25rem;
      font-size: 0.95rem;
      border-radius: var(--radius-sm);
      background: #111111;
      color: #ffffff;
      font-weight: 700;
      border: 1px solid #111111;
      box-shadow: none !important;
      transition: all 0.15s ease;
    }
    .hero-cta-btn:hover {
      background: #282828;
      border-color: #282828;
      transform: scale(0.99);
    }

    /* Floating Tactile 3D Cards with Smooth Animation */
    .floating-item {
      position: absolute;
      z-index: 10;
      pointer-events: none;
    }
    .float-sticky {
      top: 5rem;
      left: 1.5rem;
      text-align: left;
      animation: floatGentle 5s ease-in-out infinite;
    }
    .sticky-note {
      position: relative;
      background: #fef08a;
      width: 190px;
      padding: 1.2rem;
      border-radius: 8px;
      box-shadow: 0 14px 30px -6px rgba(24, 25, 27, 0.12), 0 4px 8px rgba(24, 25, 27, 0.04);
      transform: rotate(-3deg);
      font-size: 0.8125rem;
      color: #713f12;
      line-height: 1.45;
      font-weight: 500;
    }
    .pin {
      position: absolute;
      top: -6px;
      left: 50%;
      transform: translateX(-50%);
      width: 10px;
      height: 10px;
      background: #111111;
      border-radius: 50%;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    .tactile-tile.blue-check {
      margin-top: 1rem;
      margin-left: 1.5rem;
      width: 52px;
      height: 52px;
      background: #ffffff;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(24, 25, 27, 0.05);
      border: 1px solid var(--border-medium);
      color: #111111;
    }
    .tactile-tile .check-icon {
      font-size: 1.75rem;
      font-weight: 700;
    }

    .float-reminders {
      top: 6rem;
      right: 2rem;
      text-align: left;
      animation: floatGentle 6s ease-in-out infinite 0.8s;
    }
    .reminders-card {
      background: #ffffff;
      width: 220px;
      padding: 1.25rem;
      border-radius: 18px;
      box-shadow: 0 16px 36px -8px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.03);
      border: 1px solid #f0f0f0;
    }
    .rem-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.85rem;
    }
    .rem-title {
      font-size: 0.8rem;
      font-weight: 600;
      color: #9ca3af;
    }
    .tactile-icon-circle {
      width: 32px;
      height: 32px;
      background: #f3f4f6;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #4b5563;
    }
    .rem-meeting {
      font-size: 0.875rem;
      font-weight: 700;
      color: #111827;
      margin-bottom: 0.2rem;
    }
    .rem-desc {
      font-size: 0.75rem;
      color: #6b7280;
      margin-bottom: 0.65rem;
    }
    .rem-time-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.35rem 0.65rem;
      background: var(--bg-surface-hover);
      border-radius: 9999px;
      font-size: 0.72rem;
      border: 1px solid var(--border-medium);
    }
    .time-label { color: var(--text-secondary); }
    .time-val { font-weight: 700; color: var(--text-primary); }

    .float-tasks {
      bottom: 2rem;
      left: 2rem;
      text-align: left;
    }
    .tasks-card {
      background: #ffffff;
      width: 250px;
      padding: 1.25rem;
      border-radius: 18px;
      box-shadow: 0 16px 36px -8px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.03);
      border: 1px solid #f0f0f0;
    }
    .tasks-header {
      font-size: 0.8rem;
      font-weight: 700;
      color: #111827;
      margin-bottom: 0.85rem;
    }
    .task-row {
      margin-bottom: 0.85rem;
    }
    .task-row:last-child { margin-bottom: 0; }
    .task-bar-meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      margin-bottom: 0.3rem;
    }
    .task-name { font-weight: 600; color: #111827; }
    .task-due { color: #9ca3af; font-size: 0.7rem; }
    .progress-track {
      width: 100%;
      height: 6px;
      background: #f3f4f6;
      border-radius: 9999px;
      overflow: hidden;
      margin-bottom: 0.35rem;
    }
    .progress-fill {
      height: 100%;
      background: #111111;
      border-radius: 9999px;
    }
    .task-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.7rem;
      color: #6b7280;
    }

    .float-integrations {
      bottom: 2rem;
      right: 2rem;
      text-align: left;
    }
    .integrations-card {
      background: #ffffff;
      padding: 1.25rem;
      border-radius: 18px;
      box-shadow: 0 16px 36px -8px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.03);
      border: 1px solid #f0f0f0;
    }
    .int-label {
      font-size: 0.75rem;
      font-weight: 700;
      color: #9ca3af;
      margin-bottom: 0.65rem;
    }
    .int-icons-grid {
      display: flex;
      gap: 0.65rem;
    }
    .int-tile {
      width: 38px;
      height: 38px;
      background: #f9fafb;
      border: 1px solid #f0f0f0;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #4b5563;
    }

    /* SOLUTIONS SECTION */
    .solutions-section {
      max-width: 1240px;
      margin: 0 auto;
      padding: 6rem 1.5rem;
      text-align: center;
    }
    .section-badge-wrapper {
      margin-bottom: 1rem;
    }
    .section-pill-badge {
      display: inline-block;
      padding: 0.35rem 1rem;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      color: #4b5563;
      text-transform: capitalize;
    }
    .section-headline {
      font-size: 2.8rem;
      font-weight: 800;
      line-height: 1.2;
      letter-spacing: -0.03em;
      color: #111827;
      margin-bottom: 3.5rem;
    }
    .solutions-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.5rem;
      max-width: 980px;
      margin: 0 auto 4rem;
      text-align: left;
    }
    .sol-item {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .sol-icon-diamond {
      color: #f59e0b;
      font-size: 1.4rem;
    }
    .sol-text {
      font-size: 0.9rem;
      color: #4b5563;
      line-height: 1.5;
    }

    /* Obsidian Luxury Frame Dashboard Preview */
    .blue-frame-container {
      position: relative;
      background: #18191b;
      border-radius: 28px;
      padding: 3rem;
      box-shadow: 0 24px 60px -15px rgba(24, 25, 27, 0.4);
      border: 1px solid #2b2c30;
    }
    .decor-tile {
      position: absolute;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 20;
    }
    .tile-20 {
      top: 30%;
      left: -1rem;
      width: 44px;
      height: 44px;
      font-size: 1.1rem;
      color: #111827;
    }
    .tile-check {
      top: 25%;
      right: -1rem;
      width: 44px;
      height: 44px;
      color: #10b981;
    }

    .inner-dashboard-mockup {
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      display: flex;
      min-height: 480px;
      text-align: left;
      box-shadow: 0 16px 40px rgba(0,0,0,0.1);
    }
    .mock-sidebar {
      width: 220px;
      background: #fafafa;
      border-right: 1px solid #f0f0f0;
      padding: 1.5rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .mock-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 800;
      font-size: 0.95rem;
    }
    .mock-search {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 9999px;
      padding: 0.4rem 0.8rem;
      font-size: 0.78rem;
      color: #9ca3af;
    }
    .mock-nav {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .mock-nav-item {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.5rem 0.75rem;
      border-radius: 8px;
      font-size: 0.82rem;
      font-weight: 600;
      color: #6b7280;
      cursor: pointer;
    }
    .mock-nav-item.active {
      background: var(--bg-surface-hover);
      color: #111111;
      font-weight: 700;
    }

    .mock-body {
      flex: 1;
      padding: 2rem;
    }
    .mock-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.75rem;
    }
    .mock-date {
      font-size: 0.78rem;
      color: #9ca3af;
      margin-bottom: 0.2rem;
    }
    .mock-greeting {
      font-size: 1.5rem;
      font-weight: 800;
      color: #111827;
      letter-spacing: -0.02em;
    }

    .mock-dashboard-grid {
      display: grid;
      grid-template-columns: 1.3fr 1fr 1fr;
      gap: 1.25rem;
    }
    .mock-card {
      background: #fdfdfd;
      border: 1px solid #f0f0f0;
      border-radius: 16px;
      padding: 1.25rem;
    }
    .mock-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .card-head-title {
      font-size: 0.85rem;
      font-weight: 700;
      color: #111827;
    }
    .mock-task-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .mock-task-item {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.8rem;
      color: #374151;
    }
    .checkbox-circle {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1.5px solid #d1d5db;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .checkbox-circle.checked {
      background: #111111;
      border-color: #111111;
      color: #ffffff;
    }
    .checkbox-circle.checked .material-symbols-outlined {
      font-size: 12px;
    }
    .task-title-line.done {
      text-decoration: line-through;
      color: #9ca3af;
    }

    /* Stopwatch Widget in Amanda Preview */
    .timer-display-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 0.5rem 0;
    }
    .circular-timer-ring {
      position: relative;
      width: 110px;
      height: 110px;
    }
    .ring-svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }
    .ring-bg {
      fill: none;
      stroke: #f3f4f6;
      stroke-width: 8;
    }
    .ring-prog {
      fill: none;
      stroke: #111111;
      stroke-width: 8;
      stroke-dasharray: 264;
      stroke-dashoffset: 70;
      stroke-linecap: round;
    }
    .ring-inner-digits {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .big-digits {
      font-family: var(--font-mono);
      font-size: 1.15rem;
      font-weight: 800;
      color: #111827;
    }
    .sub-label {
      font-size: 0.6rem;
      font-weight: 700;
      color: #9ca3af;
      letter-spacing: 0.05em;
    }
    .btn-play-pause {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #111111;
      color: #ffffff;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(255, 88, 51, 0.35);
      transition: transform 0.15s;
    }
    .btn-play-pause:hover {
      transform: scale(1.05);
    }

    .activity-content {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .hrs-val {
      font-size: 1.5rem;
      font-weight: 800;
      color: #111827;
    }
    .hrs-unit {
      font-size: 0.85rem;
      color: #6b7280;
      margin-left: 0.2rem;
    }
    .hrs-lbl {
      display: block;
      font-size: 0.72rem;
      color: #9ca3af;
    }
    .mini-bar-strip {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      height: 60px;
      gap: 6px;
    }
    .bar-col {
      flex: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      gap: 4px;
    }
    .bar-fill {
      width: 100%;
      background: #111111;
      border-radius: 4px;
    }
    .day-lbl {
      font-size: 0.65rem;
      color: #9ca3af;
    }

    /* FEATURES SECTION */
    .features-section {
      max-width: 1240px;
      margin: 0 auto;
      padding: 6rem 1.5rem;
      text-align: center;
    }
    .section-subhead {
      font-size: 1.15rem;
      color: #6b7280;
      margin-top: -2.5rem;
      margin-bottom: 3.5rem;
    }
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2rem;
      text-align: left;
    }
    .bento-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 16px;
      padding: 2.25rem;
      box-shadow: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 290px;
    }
    .bento-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #111827;
      margin-bottom: 0.5rem;
      letter-spacing: -0.02em;
    }
    .bento-desc {
      font-size: 0.9rem;
      color: #6b7280;
      line-height: 1.5;
    }
    .mini-task-card {
      background: #f9fafb;
      border: 1px solid var(--border-medium);
      border-radius: 12px;
      padding: 1rem;
      width: 80%;
      margin-bottom: 1.5rem;
    }
    .mt-line {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.82rem;
      font-weight: 600;
      margin-bottom: 0.4rem;
      color: #374151;
    }
    .check-sm {
      color: #111111;
      font-size: 1rem;
    }
    .mt-avatars {
      display: flex;
      gap: -6px;
      margin-top: 0.65rem;
    }
    .avatar-mini {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #f3f4f6;
      color: #18191b;
      font-size: 0.65rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #ffffff;
    }
    .flex-row {
      display: flex;
      gap: 1.5rem;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .mini-chart-card {
      background: #f9fafb;
      border-radius: 14px;
      padding: 1rem;
      width: 140px;
      height: 80px;
    }
    .mc-bars {
      display: flex;
      align-items: flex-end;
      height: 100%;
      gap: 8px;
    }
    .mc-bar {
      flex: 1;
      background: #e2e8f0;
      border-radius: 4px;
    }
    .mc-bar.active {
      background: #111111;
    }
    .mini-gauge-card {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .gauge-circle {
      width: 65px;
      height: 65px;
      border-radius: 50%;
      border: 5px solid #111111;
      border-left-color: #f3f4f6;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .gauge-pct {
      font-size: 0.85rem;
      font-weight: 800;
      color: #111827;
    }
    .gauge-lbl {
      font-size: 0.7rem;
      color: #9ca3af;
      margin-top: 0.35rem;
    }
    .status-tags-strip {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .status-tag {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.25rem 0.65rem;
      border-radius: 9999px;
    }
    .status-tag.in-prog { background: var(--pastel-amber-bg); color: var(--pastel-amber-text); }
    .status-tag.review { background: var(--pastel-iris-bg); color: var(--pastel-iris-text); }
    .status-tag.completed { background: var(--pastel-green-bg); color: var(--pastel-green-text); }
    .mini-yellow-timer {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: #fef08a;
      padding: 0.5rem 1rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
    }
    .yt-digits {
      font-family: var(--font-mono);
      font-weight: 800;
      font-size: 1.1rem;
      color: #713f12;
    }
    .yt-dot-active {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #eab308;
    }

    /* INTEGRATIONS SECTION */
    .integrations-section {
      max-width: 1240px;
      margin: 0 auto;
      padding: 6rem 1.5rem;
      text-align: center;
    }
    .hub-center-node {
      display: flex;
      justify-content: center;
      margin-bottom: 3rem;
    }
    .integrations-cloud {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 1.25rem;
      max-width: 900px;
      margin: 0 auto;
    }
    .int-app-tile {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 14px;
      padding: 0.65rem 1.25rem;
      box-shadow: 0 8px 20px -4px rgba(0,0,0,0.05);
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
      transition: all 0.15s;
    }
    .int-app-tile:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 25px -4px rgba(0,0,0,0.08);
      border-color: #e5e7eb;
    }
    .app-icon {
      font-size: 1.2rem;
    }

    /* REVIEWS SECTION (Minimalist Community Reviews) */
    .reviews-section {
      max-width: 1240px;
      margin: 0 auto;
      padding: 6rem 1.5rem;
      text-align: center;
    }
    .reviews-actions-bar {
      margin: 2rem 0 2.5rem;
      display: flex;
      justify-content: center;
    }
    .btn-write-review {
      background: #111111;
      color: #ffffff;
      border: 1px solid #111111;
      padding: 0.75rem 1.5rem;
      border-radius: 9999px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.15s ease;
      box-shadow: 0 2px 6px rgba(0,0,0,0.06);
    }
    .btn-write-review:hover {
      background: #222222;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.12);
    }
    .btn-write-review .material-symbols-outlined {
      font-size: 1.15rem;
    }
    .review-success-banner {
      max-width: 540px;
      margin: 0 auto 2rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      color: #0f172a;
      padding: 0.75rem 1.25rem;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      font-size: 0.88rem;
      font-weight: 500;
    }
    .review-success-banner .check-icon {
      color: #111111;
      font-size: 1.2rem;
    }
    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      text-align: left;
    }
    .review-card {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .review-card:hover {
      border-color: #d1d5db;
      transform: translateY(-2px);
    }
    .review-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .review-stars-row {
      display: flex;
      gap: 3px;
      align-items: center;
    }
    .card-star-svg {
      width: 15px;
      height: 15px;
      fill: #e5e7eb;
      transition: fill 0.15s ease;
    }
    .card-star-svg.filled {
      fill: #111111;
    }
    .review-date {
      font-size: 0.75rem;
      color: #9ca3af;
      font-weight: 500;
    }
    .review-quote {
      font-size: 0.92rem;
      line-height: 1.6;
      color: #374151;
      margin-bottom: 1.5rem;
      flex: 1;
    }
    .review-author-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid #f3f4f6;
    }
    .review-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #f3f4f6;
      color: #111111;
      border: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.8rem;
      letter-spacing: 0.02em;
    }
    .author-details {
      flex: 1;
      min-width: 0;
    }
    .author-name {
      display: block;
      font-size: 0.85rem;
      font-weight: 700;
      color: #111827;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .author-role {
      display: block;
      font-size: 0.75rem;
      color: #6b7280;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .btn-delete-review {
      background: none;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      padding: 4px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.15s, background 0.15s;
    }
    .btn-delete-review:hover {
      color: #dc2626;
      background: #fef2f2;
    }
    .btn-delete-review .material-symbols-outlined {
      font-size: 1.1rem;
    }
    .reviews-empty-state {
      padding: 3.5rem 2rem;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 20px;
      max-width: 480px;
      margin: 2rem auto 0;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .empty-icon-circle {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
      color: #111111;
    }
    .empty-icon-circle .material-symbols-outlined {
      font-size: 1.5rem;
    }
    .empty-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: #111827;
      margin-bottom: 0.35rem;
    }
    .empty-desc {
      font-size: 0.88rem;
      color: #6b7280;
      margin-bottom: 1.5rem;
    }

    /* Review Modal */
    .review-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(17, 17, 17, 0.45);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .review-modal-card {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 20px;
      width: 100%;
      max-width: 520px;
      padding: 2rem;
      box-shadow: 0 20px 40px -8px rgba(0,0,0,0.16);
      text-align: left;
    }
    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }
    .modal-pill {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #6b7280;
      font-weight: 700;
    }
    .modal-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #111827;
      margin-top: 0.25rem;
      letter-spacing: -0.015em;
    }
    .btn-icon-close {
      background: #f3f4f6;
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #4b5563;
      transition: background 0.15s;
    }
    .btn-icon-close:hover {
      background: #e5e7eb;
      color: #111827;
    }
    .btn-icon-close .material-symbols-outlined {
      font-size: 1.15rem;
    }
    /* Auth Gate Modal */
    .auth-gate-card {
      max-width: 480px;
      text-align: center;
    }
    .auth-gate-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.75rem;
    }
    .auth-gate-icon {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: #f4f4f2;
      border: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #111111;
    }
    .auth-gate-icon .material-symbols-outlined {
      font-size: 1.75rem;
    }
    .auth-gate-desc {
      font-size: 0.92rem;
      line-height: 1.55;
      color: #4b5563;
      margin: 0;
    }
    .auth-gate-points {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      text-align: left;
      width: 100%;
      background: #f9fafb;
      border: 1px solid #f0f0ee;
      padding: 1rem 1.25rem;
      border-radius: 12px;
      box-sizing: border-box;
    }
    .gate-point {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.82rem;
      font-weight: 500;
      color: #374151;
    }
    .point-ico {
      font-size: 1.1rem;
      color: #111111;
    }
    .auth-gate-actions {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .btn-block-action {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      padding: 0.75rem;
      border-radius: 10px;
      font-size: 0.9rem;
      font-weight: 600;
      text-decoration: none;
      box-sizing: border-box;
    }

    /* PRICING SECTION */
    .pricing-section {
      max-width: 1240px;
      margin: 0 auto;
      padding: 6rem 1.5rem;
      text-align: center;
    }
    .pricing-cards-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;
      text-align: left;
      margin-top: 3.5rem;
    }
    .price-card {
      background: #ffffff;
      border: 1px solid var(--border-medium);
      border-radius: 16px;
      padding: 2.5rem;
      box-shadow: none;
      position: relative;
    }
    .pro-card-featured {
      background: #111111;
      color: #ffffff;
      transform: translateY(-4px);
      box-shadow: none;
      border: 1px solid #111111;
    }
    .pro-3d-bolt {
      position: absolute;
      top: -1.25rem;
      right: 2rem;
      width: 44px;
      height: 44px;
      background: #222222;
      color: #ffffff;
      border: 1px solid #333333;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4rem;
      box-shadow: none;
    }
    .pro-badge-pill {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 9999px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.75rem;
    }
    .p-tier-name {
      font-size: 1.25rem;
      font-weight: 800;
      margin-bottom: 0.25rem;
    }
    .p-tier-sub {
      font-size: 0.85rem;
      color: #6b7280;
      margin-bottom: 1.5rem;
    }
    .text-white { color: #ffffff !important; }
    .text-white-80 { color: rgba(255, 255, 255, 0.85) !important; }
    .p-amount-row {
      display: flex;
      align-items: baseline;
      margin-bottom: 1.75rem;
    }
    .p-currency { font-size: 1.5rem; font-weight: 700; }
    .p-val { font-size: 3rem; font-weight: 800; line-height: 1; }
    .p-per { font-size: 0.95rem; color: #9ca3af; margin-left: 0.25rem; }
    .btn-block {
      width: 100%;
      margin-bottom: 2rem;
    }
    .p-features-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .p-features-list li {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      font-size: 0.85rem;
      color: #4b5563;
    }
    .p-features-list.text-white li {
      color: rgba(255, 255, 255, 0.9);
    }
    .check-icon {
      color: #111111;
      font-size: 1.15rem;
      font-weight: 700;
    }
    .pro-card-featured .check-icon {
      color: #ffffff;
    }

    /* FOOTER SECTION */
    .chrono-footer {
      max-width: 1240px;
      margin: 0 auto;
      padding: 2rem 1.5rem 4rem;
    }
    .footer-card {
      background: #ffffff;
      border: 1px solid #f0f0f0;
      border-radius: 28px;
      padding: 3.5rem;
      box-shadow: 0 16px 45px -10px rgba(0,0,0,0.04);
    }
    .footer-top-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 3.5rem;
    }
    .footer-slogan {
      font-size: 1.75rem;
      font-weight: 800;
      letter-spacing: -0.025em;
      color: #111827;
      margin-top: 1.5rem;
      line-height: 1.25;
    }
    .footer-links-cols {
      display: flex;
      gap: 4rem;
    }
    .links-col {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .links-col a {
      font-size: 0.875rem;
      color: #4b5563;
      transition: color 0.15s;
    }
    .links-col a:hover {
      color: #111827;
    }

    /* Scattered 3D Tactile Icons Strip */
    .scattered-icons-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2.5rem 1rem;
      border-top: 1px solid #f3f4f6;
      border-bottom: 1px solid #f3f4f6;
      margin-bottom: 2rem;
    }
    .scat-icon {
      font-size: 1.85rem;
      opacity: 0.85;
      transition: transform 0.2s;
    }
    .scat-icon:hover {
      transform: translateY(-4px) scale(1.15);
    }

    .footer-bottom-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.82rem;
      color: #9ca3af;
    }
    .legal-links {
      display: flex;
      gap: 1.5rem;
    }
    .legal-links a {
      color: #9ca3af;
      transition: color 0.15s;
    }
    .legal-links a:hover {
      color: #111827;
    }

    @media (max-width: 960px) {
      .floating-item { display: none; }
      .solutions-grid, .bento-grid, .reviews-grid, .pricing-cards-grid {
        grid-template-columns: 1fr;
      }
      .mock-dashboard-grid { grid-template-columns: 1fr; }
      .footer-top-row { flex-direction: column; gap: 2rem; }
      .form-row-duo { grid-template-columns: 1fr; }
    }
  `]
})
export class LandingComponent {
  timer = inject(TimerService);
  auth = inject(AuthService);
  reviewService = inject(ReviewService);
  router = inject(Router);

  showAuthModal = false;

  handleWriteReviewClick() {
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/reviews']);
    } else {
      this.showAuthModal = true;
    }
  }

  closeAuthModal(event: MouseEvent) {
    this.showAuthModal = false;
  }

  getInitials(name?: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
}
