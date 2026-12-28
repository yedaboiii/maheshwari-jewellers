import { useEffect, useState } from 'react';
import { Award, Calendar, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/api';
import { formatINR } from '../lib/pricing';

export function GoldSchemePage() {
  const { user, rates, toast } = useStore();
  const navigate = useNavigate();
  const [monthly, setMonthly] = useState(15000);
  const [schemes, setSchemes] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadSchemes = () => {
    if (!user) return;
    apiFetch<{ schemes: any[] }>('/api/gold-schemes')
      .then((r) => setSchemes(r.schemes))
      .catch(() => {});
  };

  useEffect(() => {
    loadSchemes();
  }, [user]);

  const rate22 = rates['22K']?.ratePerGram || 8470;
  const totalPaid = monthly * 11;
  const bonus = monthly;
  const maturityValue = totalPaid + bonus;
  const estGrams = (maturityValue / rate22).toFixed(2);

  const enroll = async () => {
    if (!user) {
      toast('Please sign in first to enroll in Suvarna Sankalp 11+1.', 'maroon');
      navigate('/account');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/gold-schemes', {
        method: 'POST',
        body: JSON.stringify({ planName: 'Suvarna Sankalp 11+1', monthlyAmount: monthly }),
      });
      toast('Enrolled in Suvarna Sankalp 11+1!');
      loadSchemes();
    } catch (e: any) {
      toast(e.message || 'Enrollment failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section-pad" style={{ paddingTop: 40, maxWidth: 1020 }}>
      <div className="section-header">
        <span className="eyebrow centered">Advance Bridal &amp; Wealth Plan</span>
        <h1 className="display-title" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>
          Suvarna Sankalp <em>11+1</em>
        </h1>
        <p>Pay 11 monthly installments and House of Maheshwari contributes the 12th month free toward your hallmarked 22K gold or bridal trousseau purchase.</p>
      </div>

      <div className="card-surface" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32, marginBottom: 32 }}>
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--maroon)' }}>
            Monthly Installment: {formatINR(monthly)}
          </label>
          <input
            type="range"
            min={5000}
            max={100000}
            step={5000}
            value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#C89D54', margin: '18px 0' }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[5000, 10000, 15000, 25000, 50000].map((v) => (
              <button key={v} className={`purity-pill ${monthly === v ? 'active' : ''}`} onClick={() => setMonthly(v)}>
                {formatINR(v)}
              </button>
            ))}
          </div>
        </div>

        <div className="price-breakdown-box tabular" style={{ padding: 20 }}>
          <div className="pb-row"><span>Your 11 Monthly Payments</span><span>{formatINR(totalPaid)}</span></div>
          <div className="pb-row"><span style={{ color: 'var(--success)' }}>Maheshwari 12th Month Bonus</span><span style={{ color: 'var(--success)' }}>+ {formatINR(bonus)}</span></div>
          <div className="pb-row total"><span>Maturity Value</span><span>{formatINR(maturityValue)}</span></div>
          <div className="pb-row" style={{ marginTop: 6 }}>
            <span>Approx. 22K Gold Equivalent (@ {formatINR(rate22)}/g)</span>
            <strong>{estGrams} g</strong>
          </div>
          <button className="btn btn-gold" style={{ marginTop: 14, width: '100%' }} onClick={enroll} disabled={submitting}>
            <Sparkles size={14} /> {submitting ? 'Enrolling...' : 'Enroll in 11+1 Plan'}
          </button>
        </div>
      </div>

      {schemes.length > 0 && (
        <div>
          <h3 className="display-title" style={{ fontSize: 30, marginBottom: 14 }}>Your Active Enrollments</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
            {schemes.map((s) => (
              <div key={s.id} className="card-surface">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--maroon)' }}>{s.planName}</strong>
                  <span className="status-pill active">{s.status}</span>
                </div>
                <div className="pb-row tabular"><span>Monthly</span><strong>{formatINR(s.monthlyAmount)}</strong></div>
                <div className="pb-row tabular"><span>Progress</span><strong>{s.monthsPaid} / {s.monthsTotal} Months</strong></div>
                <div className="pb-row tabular"><span>Deposited</span><strong>{formatINR(s.totalDeposited)}</strong></div>
                <div className="pb-row tabular"><span><Calendar size={12} /> Maturity</span><span>{s.maturityDate}</span></div>
                <div className="pb-row tabular" style={{ marginTop: 6, color: 'var(--success)' }}>
                  <span><Award size={12} /> Bonus Unlocked</span><strong>{formatINR(s.bonusAmount)}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
