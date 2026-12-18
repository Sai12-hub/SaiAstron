import * as pdfjs from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;

export type AtsBreakdown = { category: string; score: number };
export type AtsResult = {
  score: number;
  isResume: boolean;
  verdict: string;
  breakdown: AtsBreakdown[];
  sectionsFound: string[];
  recommendation?: string;
};

export type AtsJobContext = {
  title?: string;
  team?: string;
  skills?: string[];
  qualifications?: string[];
  experienceLevel?: string;
  requirements?: string[];
};

const SECTION_PATTERNS: [string, RegExp][] = [
  ['Contact', /(email|phone|linkedin|github|\b@)/i],
  ['Summary', /(summary|objective|profile|about me)/i],
  ['Experience', /(experience|employment|work history|professional)/i],
  ['Education', /(education|qualification|degree|b\.?tech|b\.?e\b|bachelor|master|university|college)/i],
  ['Skills', /(skills|technologies|technical|competencies)/i],
  ['Projects', /(projects?|portfolio)/i],
  ['Certifications', /(certif|licen)/i],
];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function extractText(file: File): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
      let text = '';
      for (let page = 1; page <= Math.min(pdf.numPages, 6); page++) {
        const pdfPage = await pdf.getPage(page);
        const content = await pdfPage.getTextContent();
        text += content.items.map((item) => ('str' in item ? item.str : '')).join(' ') + '\n';
      }
      resolve(text);
    } catch (error) {
      reject(error);
    }
  });
}

function scoreSkills(text: string, skills: string[] | undefined) {
  if (!skills?.length) return 55;
  const matched = skills.filter((skill) => text.toLowerCase().includes(skill.toLowerCase()));
  return clamp((matched.length / skills.length) * 100);
}

function scoreEducation(text: string, qualifications: string[] | undefined) {
  if (!qualifications?.length) return 55;
  const matched = qualifications.filter((q) => {
    const token = q.replace(/[^a-zA-Z]/g, '');
    return token.length > 1 && text.toLowerCase().includes(token.toLowerCase());
  });
  if (!matched.length) return 25;
  return clamp(55 + (matched.length / qualifications.length) * 45);
}

function scoreExperience(text: string, experienceLevel: string | undefined) {
  const years = [...text.matchAll(/(\d{1,2})\s*\+?\s*(?:years?|yrs?)/gi)].map((m) => Number(m[1]));
  const mentioned = years.length > 0;
  if (!experienceLevel) return mentioned ? 70 : 45;
  if (experienceLevel.toLowerCase().includes('fresher')) {
    return mentioned && Math.max(...years) >= 1 ? 60 : 75;
  }
  const required = Number((experienceLevel.match(/\d+/) ?? ['3'])[0]);
  const best = mentioned ? Math.max(...years) : 0;
  if (best >= required) return 85;
  if (best >= Math.max(1, required - 1)) return 65;
  return mentioned ? 45 : 40;
}

function scoreStructure(sections: string[]) {
  const core = ['Contact', 'Experience', 'Education', 'Skills'];
  const presentCore = core.filter((s) => sections.includes(s)).length;
  return clamp((presentCore / core.length) * 100);
}

function scoreLength(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 120) return 30;
  if (words > 1400) return 55;
  return 90;
}

export async function analyzeResume(file: File, job: AtsJobContext): Promise<AtsResult> {
  const text = await extractText(file);
  const lower = text.toLowerCase();

  const resumeIndicators = ['experience', 'education', 'skill', 'project', 'resume', 'curriculum'].filter((k) => lower.includes(k)).length;
  const isResume = resumeIndicators >= 2 && text.trim().length > 80;

  const sectionsFound = SECTION_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);

  if (!isResume) {
    return {
      score: 10,
      isResume: false,
      verdict: 'This file does not look like a resume. Please upload a proper resume PDF.',
      breakdown: [
        { category: 'Document check', score: 10 },
        { category: 'Skills match', score: 0 },
        { category: 'Education match', score: 0 },
        { category: 'Experience match', score: 0 },
        { category: 'Structure', score: 0 },
        { category: 'Length', score: 0 },
      ],
      sectionsFound,
      recommendation: 'Export your resume as a text-based PDF (not a scanned image) and try again.',
    };
  }

  const skills = scoreSkills(text, job.skills);
  const education = scoreEducation(text, job.qualifications);
  const experience = scoreExperience(text, job.experienceLevel);
  const structure = scoreStructure(sectionsFound);
  const length = scoreLength(text);

  const score = clamp(skills * 0.32 + education * 0.18 + experience * 0.25 + structure * 0.15 + length * 0.1);

  const verdict = score >= 70
    ? 'Strong match — this resume aligns well with the role requirements.'
    : score >= 50
      ? 'Fair match — the resume partially matches the role. Consider strengthening it.'
      : 'Low match — the resume is missing several requirements for this role.';

  const missingSkills = (job.skills ?? []).filter((s) => !lower.includes(s.toLowerCase()));
  const recommendation = missingSkills.length
    ? `Consider highlighting these role-relevant skills if you have them: ${missingSkills.slice(0, 5).join(', ')}.`
    : undefined;

  return {
    score,
    isResume: true,
    verdict,
    breakdown: [
      { category: 'Skills match', score: skills },
      { category: 'Education match', score: education },
      { category: 'Experience match', score: experience },
      { category: 'Structure', score: structure },
      { category: 'Length', score: length },
    ],
    sectionsFound,
    recommendation,
  };
}
