import { Component, inject, signal, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardResponse } from '../../core/models/dashboard.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h4><i class="bi bi-speedometer2 me-2 text-primary"></i>Dashboard</h4>
      <p>Revenue Cycle Overview &mdash; Real-time financial metrics</p>
    </div>

    @if (loading()) {
      <div class="loading-overlay">
        <div class="text-center">
          <div class="spinner-border text-primary mb-2"></div>
          <div class="text-muted">Loading dashboard...</div>
        </div>
      </div>
    }

    @if (!loading() && dashboard()) {
      <!-- KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-3">
          <div class="stat-card">
            <div class="d-flex align-items-start justify-content-between mb-3">
              <div>
                <div class="stat-label">Total Billed</div>
                <div class="stat-value">{{ dashboard()!.totalBilledAmount | currency }}</div>
              </div>
              <div class="stat-icon" style="background:#dbeafe;color:#1d4ed8;">
                <i class="bi bi-currency-dollar"></i>
              </div>
            </div>
            <div style="font-size:.75rem;color:#64748b;">
              <i class="bi bi-receipt me-1"></i>{{ dashboard()!.totalClaims }} total claims
            </div>
          </div>
        </div>

        <div class="col-sm-6 col-xl-3">
          <div class="stat-card">
            <div class="d-flex align-items-start justify-content-between mb-3">
              <div>
                <div class="stat-label">Insurance Payments</div>
                <div class="stat-value">{{ dashboard()!.totalInsurancePayments | currency }}</div>
              </div>
              <div class="stat-icon" style="background:#d1fae5;color:#065f46;">
                <i class="bi bi-shield-check"></i>
              </div>
            </div>
            <div style="font-size:.75rem;color:#064e3b;">
              <i class="bi bi-arrow-up-circle me-1 text-success"></i>Insurance collected
            </div>
          </div>
        </div>

        <div class="col-sm-6 col-xl-3">
          <div class="stat-card">
            <div class="d-flex align-items-start justify-content-between mb-3">
              <div>
                <div class="stat-label">Patient Payments</div>
                <div class="stat-value">{{ dashboard()!.totalPatientPayments | currency }}</div>
              </div>
              <div class="stat-icon" style="background:#fef3c7;color:#92400e;">
                <i class="bi bi-person-check"></i>
              </div>
            </div>
            <div style="font-size:.75rem;color:#64748b;">
              <i class="bi bi-person me-1"></i>Patient responsibility
            </div>
          </div>
        </div>

        <div class="col-sm-6 col-xl-3">
          <div class="stat-card">
            <div class="d-flex align-items-start justify-content-between mb-3">
              <div>
                <div class="stat-label">Denial Rate</div>
                <div class="stat-value" [class.text-danger]="dashboard()!.denialRate > 15">
                  {{ dashboard()!.denialRate | number:'1.1-1' }}%
                </div>
              </div>
              <div class="stat-icon" style="background:#fee2e2;color:#991b1b;">
                <i class="bi bi-x-circle"></i>
              </div>
            </div>
            <div style="font-size:.75rem;color:#64748b;">
              {{ dashboard()!.deniedClaims }} denied / {{ dashboard()!.totalClaims }} total
            </div>
          </div>
        </div>
      </div>

      <!-- Claim Status Row -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="rc-card p-3 text-center">
            <div class="fs-3 fw-bold text-secondary">{{ dashboard()!.draftClaims }}</div>
            <span class="badge bg-secondary">DRAFT</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="rc-card p-3 text-center">
            <div class="fs-3 fw-bold text-success">{{ dashboard()!.approvedClaims }}</div>
            <span class="badge bg-success">APPROVED</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="rc-card p-3 text-center">
            <div class="fs-3 fw-bold text-danger">{{ dashboard()!.deniedClaims }}</div>
            <span class="badge bg-danger">DENIED</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="rc-card p-3 text-center">
            <div class="fs-3 fw-bold text-primary">{{ dashboard()!.processedClaims }}</div>
            <span class="badge bg-primary">PROCESSED</span>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="rc-card p-3" style="height:320px;">
            <h6 class="fw-bold text-secondary mb-3 text-uppercase" style="font-size:.75rem;letter-spacing:.5px;">
              Payment Distribution
            </h6>
            <canvas #pieChart></canvas>
          </div>
        </div>
        <div class="col-md-8">
          <div class="rc-card p-3" style="height:320px;">
            <h6 class="fw-bold text-secondary mb-3 text-uppercase" style="font-size:.75rem;letter-spacing:.5px;">
              Denials by Reason
            </h6>
            <canvas #reasonChart></canvas>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-md-6">
          <div class="rc-card p-3" style="height:280px;">
            <h6 class="fw-bold text-secondary mb-3 text-uppercase" style="font-size:.75rem;letter-spacing:.5px;">
              Denials by Category
            </h6>
            <canvas #categoryChart></canvas>
          </div>
        </div>
        <div class="col-md-6">
          <div class="rc-card p-3" style="height:280px;">
            <h6 class="fw-bold text-secondary mb-3 text-uppercase" style="font-size:.75rem;letter-spacing:.5px;">
              Adjustments Total
            </h6>
            <div class="d-flex flex-column align-items-center justify-content-center h-75">
              <div style="font-size:2rem;font-weight:700;color:#1e293b;">
                {{ dashboard()!.totalAdjustments | currency }}
              </div>
              <div class="text-muted mt-2" style="font-size:.85rem;">Total write-off adjustments</div>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit, AfterViewInit {
  private dashSvc = inject(DashboardService);

  loading = this.dashSvc.loading;
  dashboard = this.dashSvc.dashboard;

  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('reasonChart') reasonChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') categoryChartRef!: ElementRef<HTMLCanvasElement>;

  private charts: Chart[] = [];

  ngOnInit(): void {
    this.dashSvc.loadDashboard().subscribe();
  }

  ngAfterViewInit(): void {
    // Watch for data and render charts
    const interval = setInterval(() => {
      const data = this.dashboard();
      if (data && this.pieChartRef) {
        clearInterval(interval);
        this.renderCharts(data);
      }
    }, 300);
  }

  private renderCharts(data: DashboardResponse): void {
    this.charts.forEach(c => c.destroy());
    this.charts = [];

    // Pie chart
    if (data.paymentPieChart && this.pieChartRef) {
      const pie = new Chart(this.pieChartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: data.paymentPieChart.labels,
          datasets: [{
            data: data.paymentPieChart.values,
            backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'],
            borderWidth: 2,
            borderColor: '#fff'
          }]
        },
        options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { position: 'bottom' } } }
      });
      this.charts.push(pie);
    }

    // Denial by reason
    if (data.denialByReasonChart && this.reasonChartRef) {
      const bar = new Chart(this.reasonChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: data.denialByReasonChart.labels,
          datasets: [{
            label: 'Count',
            data: data.denialByReasonChart.values,
            backgroundColor: '#ef444488',
            borderColor: '#ef4444',
            borderWidth: 1,
            borderRadius: 4
          }]
        },
        options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false } } }
      });
      this.charts.push(bar);
    }

    // Denial by category
    if (data.denialByCategoryChart && this.categoryChartRef) {
      const cat = new Chart(this.categoryChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: data.denialByCategoryChart.labels,
          datasets: [{
            label: 'Count',
            data: data.denialByCategoryChart.values,
            backgroundColor: '#8b5cf688',
            borderColor: '#8b5cf6',
            borderWidth: 1,
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { display: false } }
        }
      });
      this.charts.push(cat);
    }
  }
}
