/* eslint-disable react/prop-types */
import { Card } from "@components/components/ui/card";
import { METRIC_CONFIG } from "./expense.constants";
import { formatCurrency } from "./expense.utils";

export default function ExpenseMetrics({ analytics, loading }) {
  return (
    <section className="expense-kpi-grid" aria-label="Expense summary">
      {METRIC_CONFIG.map(({ key, label, icon: Icon, suffix }) => {
        const metric = analytics[key];
        const counts = Number(metric?.counts) || 0;

        return (
          <Card key={key} className={`expense-kpi-card expense-kpi-${key}`}>
            <span className="expense-kpi-icon">
              <Icon className="expense-kpi-symbol" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="expense-kpi-label" title={label}>{label}</p>
              {loading ? (
                <div className="expense-kpi-loading animate-pulse" />
              ) : (
                <p className="expense-kpi-amount">
                  {formatCurrency(metric?.amount)}
                </p>
              )}
              <p className="expense-kpi-caption">
                {suffix === "Claims" ? `${counts} ${counts === 1 ? "Claim" : suffix}` : suffix}
              </p>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
