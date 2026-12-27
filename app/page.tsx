'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import news from '../data/news.json';
import publications from '../data/publications.json';
import scholar from '../public/scholar.json';
import { formatScholarUpdatedAt, isScholarStale, publicationCitations } from '../lib/scholar';
import { Icon } from './icons';

const email = '222042011@link.cuhk.edu.cn';
const scholarUrl = 'https://scholar.google.com/citations?user=' + scholar.scholarId;
const syncedAt = formatScholarUpdatedAt(scholar.updatedAt);
const filters = ['ALL', 'JOURNAL', 'CONFERENCE', 'PREPRINT', 'WORKSHOP'] as const;

const copy = {
  en: {
    about: 'About', news: 'News', publications: 'Publications', contact: 'Contact', top: 'Back to top',
    name: 'Chenhao Si', otherName: '司辰昊', language: '中文',
    role: 'PhD Candidate, School of Data Science',
    university: 'The Chinese University of Hong Kong, Shenzhen',
    bio: 'I work on scientific machine learning. I use physics-informed neural networks and neural operators to solve partial differential equations and reconstruct how physical systems evolve from sparse observations.',
    email: 'Email', scholar: 'Google Scholar',
    heading: 'Selected publications', filter: 'Filter publications',
    types: { ALL: 'All', JOURNAL: 'Journals', CONFERENCE: 'Conferences', PREPRINT: 'Preprints', WORKSHOP: 'Workshops' },
    paper: 'Paper', code: 'Code', cited: 'Cited by', citations: 'citations', works: 'works',
    updated: 'Last updated', stale: 'No update in the past seven days.', snapshot: 'Saved data',
    invite: 'For questions or collaborations, email me at',
  },
  zh: {
    about: '简介', news: '动态', publications: '论文', contact: '联系', top: '回到顶部',
    name: '司辰昊', otherName: 'Chenhao Si', language: 'EN',
    role: '数据科学学院博士研究生',
    university: '香港中文大学（深圳）',
    bio: '我的研究方向是科学机器学习。我利用物理信息神经网络和神经算子求解偏微分方程，并从稀疏观测中重建物理系统的演化过程。',
    email: '邮箱', scholar: '谷歌学术',
    heading: '精选论文', filter: '按类型筛选论文',
    types: { ALL: '全部', JOURNAL: '期刊', CONFERENCE: '会议', PREPRINT: '预印本', WORKSHOP: '研讨会' },
    paper: '论文', code: '代码', cited: '被引', citations: '次引用', works: '篇成果',
    updated: '更新于', stale: '过去七天暂无更新。', snapshot: '历史数据',
    invite: '欢迎通过邮件交流研究问题或洽谈合作。',
  },
};

type Language = keyof typeof copy;

function setDocumentLanguage(language: Language) {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
}

function Authors({ names }: { names: string }) {
  return names.split(', ').map((name, index) => (
    <span key={index}>{index > 0 && ', '}{name === 'Chenhao Si' ? <strong>{name}</strong> : name}</span>
  ));
}

export default function Home() {
  const [language, setLanguage] = useState<Language>('en');
  const [filter, setFilter] = useState<typeof filters[number]>('ALL');
  const [stale, setStale] = useState(false);
  const t = copy[language];
  const nextLanguage = language === 'zh' ? 'en' : 'zh';
  const papers = publications.filter(paper => filter === 'ALL' || paper.type === filter);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = localStorage.getItem('chenhao-language');
      const preferred = saved === 'zh' || saved === 'en' ? saved
        : navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
      setLanguage(preferred);
      setDocumentLanguage(preferred);
      setStale(isScholarStale(scholar.updatedAt, Date.now()));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggleLanguage() {
    setLanguage(nextLanguage);
    setDocumentLanguage(nextLanguage);
    localStorage.setItem('chenhao-language', nextLanguage);
  }

  return (
    <div className="page" id="top">
      <header id="profile">
        <a className="mark" href="#top" aria-label={t.name}>
          <Image src="/wave.svg" width={65} height={38} alt="" />
        </a>
        <nav>
          <a href="#about">{t.about}</a>
          <a href="#news">{t.news}</a>
          <a href="#publications">{t.publications}</a>
          <a href="#contact">{t.contact}</a>
          <button type="button" onClick={toggleLanguage} lang={nextLanguage}>
            <Icon name="globe" />{t.language}
          </button>
        </nav>
      </header>

      <main>
        <section id="about" aria-labelledby="name">
          <div className="identity">
            <h1 id="name">{t.name}<span lang={nextLanguage}>{t.otherName}</span></h1>
            <p className="role">{t.role}</p>
            <p className="institution">{t.university}</p>
          </div>
          <Image priority className="portrait" src="/profile.jpg" alt={t.name} width={1024} height={1416} />
          <div className="intro" id="research">
            <p>{t.bio}</p>
            <div className="links">
              <a href={'mailto:' + email}><Icon name="email" />{t.email}</a>
              <a href={scholarUrl} target="_blank" rel="noreferrer"><Icon name="scholar" />{t.scholar}</a>
              <a href="https://github.com/S-Chenhao" target="_blank" rel="noreferrer"><Icon name="github" />GitHub</a>
              <a href="https://orcid.org/0009-0006-5314-4632" target="_blank" rel="noreferrer"><Icon name="orcid" />ORCID</a>
            </div>
          </div>
        </section>

        <section id="news" aria-labelledby="news-heading">
          <h2 id="news-heading">{t.news}</h2>
          <ul>
            {news.map(item => {
              const [before, label, after] = item[language];
              return (
                <li key={item.url}>
                  <time dateTime={item.date}>{item.date.replace('-', '.')}</time>
                  <p>{before}<a href={item.url} target="_blank" rel="noreferrer">{label}</a>{after}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="publications" aria-labelledby="papers">
          <div className="section-heading">
            <h2 id="papers">{t.heading}</h2>
            <div className="filters" role="group" aria-label={t.filter}>
              {filters.map(type => (
                <button key={type} type="button" aria-pressed={filter === type} onClick={() => setFilter(type)}>
                  {t.types[type]}
                </button>
              ))}
            </div>
          </div>
          <ul aria-live="polite">
            {papers.map(paper => (
              <li key={paper.url}>
                <span className="year">{paper.year}</span>
                <div>
                  <h3>
                    <a href={paper.url} target="_blank" rel="noreferrer">
                      {language === 'zh' ? paper.titleZh : paper.title}
                    </a>
                  </h3>
                  <p className="authors"><Authors names={paper.authors} /></p>
                  <p className="venue"><i>{paper.venue}{paper.type === 'CONFERENCE' && ' ' + paper.year}</i></p>
                  <div className="resources">
                    <a href={paper.url} target="_blank" rel="noreferrer">{t.paper}<Icon name="external" /></a>
                    {paper.code && <a href={paper.code} target="_blank" rel="noreferrer">{t.code}<Icon name="external" /></a>}
                    <span>{t.cited} {publicationCitations(paper, scholar) ?? '—'}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="stats">
            <a href={scholarUrl} target="_blank" rel="noreferrer">{t.scholar}<Icon name="external" /></a>
            <span>{scholar.totalCitations} {t.citations} · h-index {scholar.hIndex} · {scholar.publications.length} {t.works}</span>
            <span>{syncedAt ? t.updated + ' ' + syncedAt + ' (UTC+8)' : t.snapshot} {stale && t.stale}</span>
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">{t.contact}</h2>
          <p>{t.invite} <a href={'mailto:' + email}>{email}</a>{language === 'en' && '.'}</p>
        </section>
      </main>
      <footer>
        <span>© {new Date().getFullYear()} {t.name}</span>
        <a href="#top">{t.top}<Icon name="up" /></a>
      </footer>
    </div>
  );
}
