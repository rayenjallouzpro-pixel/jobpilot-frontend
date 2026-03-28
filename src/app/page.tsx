import Link from 'next/link'
import LandingNav from '@/components/LandingNav'

export default function Home() {
  return (
    <>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #080810; color: #E8E6FF; font-family: var(--font-dm-sans, 'DM Sans', sans-serif); overflow-x: hidden; }
        .glow { position: fixed; width: 600px; height: 600px; background: radial-gradient(circle, rgba(120,80,255,0.15) 0%, transparent 70%); border-radius: 50%; pointer-events: none; top: -100px; left: 50%; transform: translateX(-50%); z-index: 0; }
        .gradient-text { background: linear-gradient(135deg, #fff 30%, #a78bfa 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .section-label { color: #a78bfa; font-size: 13px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 16px; }
        .feature-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 20px; padding: 32px; transition: all 0.3s; position: relative; overflow: hidden; }
        .feature-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(120,80,255,0.5), transparent); opacity: 0; transition: opacity 0.3s; }
        .feature-card:hover { border-color: rgba(120,80,255,0.3); transform: translateY(-4px); }
        .feature-card:hover::before { opacity: 1; }
        .feature-icon { width: 48px; height: 48px; background: rgba(120,80,255,0.15); border: 1px solid rgba(120,80,255,0.3); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 20px; }
        .pricing-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 40px; }
        .pricing-card.popular { background: linear-gradient(135deg, rgba(120,80,255,0.15), rgba(168,85,247,0.1)); border-color: rgba(120,80,255,0.4); box-shadow: 0 0 40px rgba(120,80,255,0.1); }
        .plan-btn { display: block; width: 100%; padding: 12px; border-radius: 10px; text-align: center; font-size: 14px; font-weight: 500; cursor: pointer; text-decoration: none; transition: all 0.2s; margin-top: 32px; font-family: var(--font-dm-sans, sans-serif); }
        .plan-btn-outline { background: transparent; border: 1px solid rgba(255,255,255,0.15); color: rgba(232,230,255,0.7); }
        .plan-btn-outline:hover { border-color: rgba(255,255,255,0.3); color: #E8E6FF; }
        .plan-btn-filled { background: linear-gradient(135deg, #7c3aed, #a855f7); border: none; color: white; box-shadow: 0 0 20px rgba(120,80,255,0.3); }
        .plan-btn-filled:hover { box-shadow: 0 0 30px rgba(120,80,255,0.5); transform: translateY(-1px); }
        .mock-bar { background: rgba(255,255,255,0.04); padding: 14px 20px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .mock-item { height: 10px; background: rgba(255,255,255,0.08); border-radius: 4px; margin-bottom: 12px; }
        .mock-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 16px; }
        .badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(120,80,255,0.1); border: 1px solid rgba(120,80,255,0.3); color: #a78bfa; padding: 6px 14px; border-radius: 100px; font-size: 13px; font-weight: 500; margin-bottom: 32px; }
        .badge-dot { width: 6px; height: 6px; background: #a78bfa; border-radius: 50%; animation: pulse 2s infinite; }
        .btn-primary { background: linear-gradient(135deg, #7c3aed, #a855f7); border: none; color: white; padding: 12px 28px; border-radius: 10px; font-size: 15px; font-weight: 500; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 0 30px rgba(120,80,255,0.3); font-family: var(--font-dm-sans, sans-serif); }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 0 40px rgba(120,80,255,0.5); }
        .btn-ghost { background: transparent; border: 1px solid rgba(232,230,255,0.15); color: rgba(232,230,255,0.7); padding: 12px 28px; border-radius: 10px; font-size: 15px; font-weight: 500; cursor: pointer; text-decoration: none; transition: all 0.2s; font-family: var(--font-dm-sans, sans-serif); display: inline-block; }
        .btn-ghost:hover { border-color: rgba(232,230,255,0.3); color: #E8E6FF; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @media (max-width: 768px) { h1 { font-size: 44px !important; letter-spacing: -1px !important; } }
      `}</style>

      <div className="glow" />

      {/* NAV — client component with auth detection */}
      <LandingNav />

      {/* HERO */}
      <section style={{padding:'160px 60px 80px', maxWidth:'1200px', margin:'0 auto', position:'relative', zIndex:1}}>
        <div className="badge"><span className="badge-dot" />&nbsp; IA · Recherche d'emploi automatisée</div>
        <h1 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'80px', fontWeight:800, lineHeight:1.0, letterSpacing:'-3px', marginBottom:'28px', maxWidth:'800px'}}>
          <span className="gradient-text">Trouvez votre emploi</span><br/>
          pendant que<br/>vous dormez.
        </h1>
        <p style={{fontSize:'18px', color:'rgba(232,230,255,0.55)', lineHeight:1.7, maxWidth:'520px', marginBottom:'40px'}}>
          JobPilot scrape les meilleures offres chaque matin à 7h, génère votre lettre de motivation par IA et optimise votre CV pour passer les filtres ATS.
        </p>
        <div style={{display:'flex', gap:'12px', flexWrap:'wrap', marginBottom:'80px'}}>
          <Link href="/register" className="btn-primary">Commencer gratuitement →</Link>
          <a href="#how" className="btn-ghost">Voir comment ça marche</a>
        </div>
        <div style={{display:'flex', gap:'60px', paddingTop:'48px', borderTop:'1px solid rgba(232,230,255,0.08)'}}>
          {[
            {num:'7h00', label:'Offres disponibles chaque matin'},
            {num:'3×', label:'Plus de réponses'},
            {num:'85%', label:'Score ATS moyen'},
            {num:'2min', label:'Pour candidater'},
          ].map((s,i) => (
            <div key={i}>
              <div style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'36px', fontWeight:800, background:'linear-gradient(135deg,#fff,#a78bfa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>{s.num}</div>
              <div style={{color:'rgba(232,230,255,0.4)', fontSize:'13px', marginTop:'4px'}}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* DASHBOARD MOCKUP */}
      <div style={{maxWidth:'1200px', margin:'0 auto 100px', padding:'0 60px', position:'relative', zIndex:1}}>
        <div style={{background:'rgba(255,255,255,0.03)', border:'1px solid rgba(120,80,255,0.2)', borderRadius:'20px', overflow:'hidden', boxShadow:'0 0 80px rgba(120,80,255,0.1), 0 40px 80px rgba(0,0,0,0.4)'}}>
          <div className="mock-bar">
            <div style={{width:'12px', height:'12px', borderRadius:'50%', background:'#ff5f57'}} />
            <div style={{width:'12px', height:'12px', borderRadius:'50%', background:'#febc2e'}} />
            <div style={{width:'12px', height:'12px', borderRadius:'50%', background:'#28c840'}} />
            <div style={{flex:1, textAlign:'center', color:'rgba(255,255,255,0.2)', fontSize:'12px'}}>app.jobpilot.fr/dashboard</div>
          </div>
          <div style={{padding:'24px', display:'grid', gridTemplateColumns:'200px 1fr', gap:'20px', height:'280px'}}>
            <div style={{background:'rgba(255,255,255,0.03)', borderRadius:'12px', padding:'16px'}}>
              <div className="mock-item" style={{width:'50%', height:'14px', background:'rgba(120,80,255,0.5)', marginBottom:'24px'}} />
              <div className="mock-item" style={{width:'80%', background:'rgba(120,80,255,0.4)'}} />
              <div className="mock-item" style={{width:'60%'}} />
              <div className="mock-item" style={{width:'70%'}} />
              <div className="mock-item" style={{width:'60%'}} />
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px', alignContent:'start'}}>
              {[
                {color:'rgba(120,80,255,0.3)'},
                {color:'rgba(34,197,94,0.3)'},
                {color:'rgba(251,191,36,0.3)'},
              ].map((c,i) => (
                <div key={i} className="mock-card">
                  <div style={{height:'8px', background:'rgba(255,255,255,0.15)', borderRadius:'3px', marginBottom:'12px', width:'60%'}} />
                  <div style={{height:'24px', background:c.color, borderRadius:'6px', width:'40%', marginBottom:'8px'}} />
                  <div style={{height:'6px', background:'rgba(255,255,255,0.06)', borderRadius:'3px', width:'80%'}} />
                </div>
              ))}
              <div style={{gridColumn:'1 / -1', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:'12px', padding:'16px'}}>
                {[100,85,90,75,70].map((w,i) => (
                  <div key={i} style={{height:'8px', background:'rgba(255,255,255,0.07)', borderRadius:'3px', marginBottom:'10px', width:`${w}%`}} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" style={{padding:'80px 60px', maxWidth:'1200px', margin:'0 auto', position:'relative', zIndex:1}}>
        <div className="section-label">Fonctionnalités</div>
        <h2 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'48px', fontWeight:800, letterSpacing:'-2px', marginBottom:'60px', lineHeight:1.1}}>
          Tout ce qu'il faut<br/><span style={{color:'rgba(232,230,255,0.3)'}}>pour trouver un emploi.</span>
        </h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'20px'}}>
          {[
            {icon:'⏰', title:'Veille automatique à 7h', desc:"Chaque matin, JobPilot scrape Indeed, Adzuna et d'autres plateformes pour vous livrer les meilleures offres."},
            {icon:'✍️', title:'Lettre de motivation IA', desc:"Une lettre personnalisée générée pour chaque offre, adaptée à votre profil. Jamais générique."},
            {icon:'🎯', title:'Score ATS & mots-clés', desc:"Analysez le match entre votre CV et l'offre. Découvrez les mots-clés manquants."},
            {icon:'📄', title:'Analyse de votre CV', desc:"Uploadez votre PDF — JobPilot l'analyse et personnalise chaque candidature."},
            {icon:'🔔', title:'Alertes personnalisées', desc:"Définissez vos critères : poste, ville, salaire. Recevez uniquement ce qui vous correspond."},
            {icon:'📊', title:'Suivi des candidatures', desc:"Un dashboard clair pour suivre toutes vos candidatures et scores ATS."},
          ].map((f,i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'17px', fontWeight:700, marginBottom:'10px'}}>{f.title}</h3>
              <p style={{color:'rgba(232,230,255,0.45)', fontSize:'14px', lineHeight:1.6}}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW */}
      <section id="how" style={{padding:'80px 60px', maxWidth:'1200px', margin:'0 auto', position:'relative', zIndex:1}}>
        <div className="section-label">Comment ça marche</div>
        <h2 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'48px', fontWeight:800, letterSpacing:'-2px', marginBottom:'60px', lineHeight:1.1}}>Simple comme bonjour.</h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'32px'}}>
          {[
            {n:'01', title:'Créez votre profil', desc:'Renseignez vos critères, uploadez votre CV et définissez le poste recherché.'},
            {n:'02', title:'JobPilot veille', desc:'Chaque matin à 7h, les meilleures offres sont collectées automatiquement.'},
            {n:'03', title:'LM & ATS générés', desc:"Pour chaque offre, une lettre et un score ATS sont créés par IA."},
            {n:'04', title:'Vous candidatez', desc:'Relisez, validez et envoyez. Le plus dur est déjà fait.'},
          ].map((s,i) => (
            <div key={i}>
              <div style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'56px', fontWeight:800, background:'linear-gradient(135deg,rgba(120,80,255,0.3),rgba(120,80,255,0.05))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', lineHeight:1, marginBottom:'16px'}}>{s.n}</div>
              <h3 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'16px', fontWeight:700, marginBottom:'10px'}}>{s.title}</h3>
              <p style={{color:'rgba(232,230,255,0.4)', fontSize:'13px', lineHeight:1.6}}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{padding:'80px 60px', maxWidth:'1200px', margin:'0 auto', position:'relative', zIndex:1}}>
        <div style={{textAlign:'center', marginBottom:'60px'}}>
          <div className="section-label">Tarifs</div>
          <h2 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'48px', fontWeight:800, letterSpacing:'-2px', lineHeight:1.1}}>Simple et transparent.</h2>
        </div>
        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'20px', maxWidth:'860px', margin:'0 auto'}}>
          {[
            {name:'GRATUIT', price:'0€', period:'/mois · Pour découvrir', features:['5 offres par jour','3 LM par mois','Score ATS basique'], popular:false, cta:'Commencer'},
            {name:'PRO', price:'19€', period:'/mois · Pour une recherche active', features:['Offres illimitées','LM illimitées','Score ATS complet','Alertes prioritaires','Suivi candidatures'], popular:true, cta:"Commencer l'essai"},
            {name:'PREMIUM', price:'39€', period:'/mois · Pour maximiser', features:['Tout Pro inclus','Révision CV IA','Support prioritaire','Multi-profils'], popular:false, cta:"Commencer l'essai"},
          ].map((p,i) => (
            <div key={i} className={`pricing-card ${p.popular ? 'popular' : ''}`}>
              {p.popular && <div style={{fontSize:'11px', color:'#a78bfa', fontWeight:600, letterSpacing:'0.1em', marginBottom:'16px'}}>★ POPULAIRE</div>}
              <div style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'14px', fontWeight:700, color:'rgba(232,230,255,0.5)', marginBottom:'8px'}}>{p.name}</div>
              <div style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'48px', fontWeight:800, ...(p.popular ? {background:'linear-gradient(135deg,#fff,#a78bfa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'} : {})}}>{p.price}</div>
              <div style={{color:'rgba(232,230,255,0.4)', fontSize:'14px', marginBottom:'32px'}}>{p.period}</div>
              {p.features.map((f,j) => (
                <div key={j} style={{display:'flex', alignItems:'center', gap:'10px', fontSize:'13px', color:'rgba(232,230,255,0.6)', marginBottom:'12px'}}>
                  <span style={{color:'#a78bfa'}}>✓</span> {f}
                </div>
              ))}
              <Link href="/register" className={`plan-btn ${p.popular ? 'plan-btn-filled' : 'plan-btn-outline'}`}>{p.cta}</Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div style={{margin:'0 60px 80px', background:'linear-gradient(135deg,rgba(120,80,255,0.15),rgba(168,85,247,0.08))', border:'1px solid rgba(120,80,255,0.25)', borderRadius:'24px', padding:'80px 60px', textAlign:'center', position:'relative', zIndex:1, overflow:'hidden'}}>
        <h2 style={{fontFamily:"var(--font-syne), sans-serif", fontSize:'52px', fontWeight:800, letterSpacing:'-2px', marginBottom:'16px', lineHeight:1.1}}>
          Prêt à laisser l'IA<br/>travailler pour vous ?
        </h2>
        <p style={{color:'rgba(232,230,255,0.5)', fontSize:'17px', marginBottom:'40px'}}>
          Rejoignez des milliers de candidats qui reçoivent leurs offres chaque matin.
        </p>
        <Link href="/register" className="btn-primary" style={{fontSize:'16px', padding:'14px 36px'}}>
          Commencer gratuitement →
        </Link>
      </div>

      {/* FOOTER */}
      <footer style={{borderTop:'1px solid rgba(255,255,255,0.06)', padding:'40px 60px', display:'flex', justifyContent:'space-between', alignItems:'center', position:'relative', zIndex:1}}>
        <div className="logo">JobPilot</div>
        <div style={{display:'flex', gap:'32px'}}>
          {['Mentions légales', 'Confidentialité', 'Contact'].map((l,i) => (
            <a key={i} href="#" style={{color:'rgba(232,230,255,0.3)', textDecoration:'none', fontSize:'13px'}}>{l}</a>
          ))}
        </div>
        <div style={{color:'rgba(232,230,255,0.2)', fontSize:'13px'}}>© 2026 JobPilot</div>
      </footer>
    </>
  )
}