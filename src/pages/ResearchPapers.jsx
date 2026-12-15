import { useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Quote,
  Copy,
  Check,
  Calendar,
  MapPin,
  FileText,
} from 'lucide-react';
import papersData from '../data/papers.json';

export default function ResearchPapers() {
  const [openBibtexId, setOpenBibtexId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const toggleBibtex = (id) => {
    setOpenBibtexId((prev) => (prev === id ? null : id));
  };

  const handleCopyBibtex = async (id, bibtex) => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-6 md:px-16 space-y-12 py-16">
      <div className="max-w-3xl border-b-2 border-primary pb-4">
        <div className="flex items-center space-x-4 mb-4">
          <BookOpen className="text-primary flex-shrink-0" size={36} />
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-wide md:tracking-widest uppercase text-primary">
            Research Papers
          </h1>
        </div>
        <p className="text-xl text-primary/80 font-semibold italic">
          Peer-reviewed publications and research across 3D scene understanding, multimodal sensor fusion, and theoretical AI.
        </p>
      </div>

      <div className="space-y-8">
        {papersData.map((paper) => {
          const isBibtexOpen = openBibtexId === paper.id;
          const isCopied = copiedId === paper.id;

          return (
            <article
              key={paper.id}
              className="group relative p-6 sm:p-8 bg-card border-2 border-primary shadow-[6px_6px_0px_var(--shadow-color)] hover:-translate-y-1 hover:shadow-[8px_8px_0px_var(--shadow-color)] transition-all"
            >
              {/* Top Venue & Metadata Badges */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-primary bg-secondary border border-primary px-2.5 py-0.5">
                  {paper.year}
                </span>
                {paper.shortVenue && (
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary border border-primary px-2.5 py-0.5">
                    {paper.shortVenue}
                  </span>
                )}
                {paper.publisher && (
                  <span className="text-xs sm:text-sm font-bold text-primary/80 border border-primary/40 px-2.5 py-0.5">
                    {paper.publisher}
                  </span>
                )}
                {paper.publishedDate && (
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary/70 italic">
                    <Calendar size={14} />
                    {paper.publishedDate}
                  </span>
                )}
                {paper.location && (
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary/70 italic">
                    <MapPin size={14} />
                    {paper.location}
                  </span>
                )}
                {paper.pages && (
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary/70 italic">
                    <FileText size={14} />
                    pp. {paper.pages}
                  </span>
                )}
              </div>

              {/* Paper Title */}
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold mb-3 text-primary leading-snug">
                {paper.title}
              </h2>

              {/* Authors */}
              {paper.authors && paper.authors.length > 0 && (
                <p className="text-sm sm:text-base text-primary/85 mb-3 leading-relaxed">
                  {paper.authors.map((author, idx) => {
                    const isSelf = author.toLowerCase().includes('rijaul haque');
                    return (
                      <span key={author}>
                        <span
                          className={
                            isSelf
                              ? 'font-extrabold text-primary underline decoration-primary/70 underline-offset-4'
                              : 'font-semibold text-primary/80'
                          }
                        >
                          {author}
                        </span>
                        {idx < paper.authors.length - 1 ? ', ' : ''}
                      </span>
                    );
                  })}
                </p>
              )}

              {/* Full Conference / Proceedings & DOI */}
              <div className="text-sm font-semibold text-primary/75 italic mb-5 space-y-1 border-l-2 border-primary/40 pl-3">
                <p>Published in: {paper.conference}</p>
                {paper.doi && (
                  <p className="not-italic font-bold text-primary/85 break-all">
                    DOI:{' '}
                    <a
                      href={paper.doiUrl || `https://doi.org/${paper.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-primary/50 hover:decoration-primary transition-colors"
                    >
                      {paper.doi}
                    </a>
                  </p>
                )}
              </div>

              {/* Abstract */}
              <div className="mb-6">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-primary/60 mb-1.5">
                  Abstract
                </h3>
                <p className="text-primary/85 text-sm sm:text-base text-justify font-semibold leading-relaxed">
                  {paper.abstract}
                </p>
              </div>

              {/* Tags */}
              {paper.tags && paper.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {paper.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 text-xs font-bold bg-secondary text-primary border border-primary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Links */}
              <div className="pt-5 border-t-2 border-primary/20 flex flex-wrap items-center gap-3">
                {paper.ieeeUrl && (
                  <a
                    href={paper.ieeeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border-2 border-primary bg-background text-primary hover:bg-secondary font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-[3px_3px_0px_var(--shadow-color)] hover:shadow-[4px_4px_0px_var(--shadow-color)]"
                  >
                    <span>IEEE Xplore</span>
                    <ExternalLink size={15} />
                  </a>
                )}

                {paper.doiUrl && (
                  <a
                    href={paper.doiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border-2 border-primary bg-background text-primary hover:bg-secondary font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-[3px_3px_0px_var(--shadow-color)] hover:shadow-[4px_4px_0px_var(--shadow-color)]"
                  >
                    <span>DOI Link</span>
                    <ExternalLink size={15} />
                  </a>
                )}

                {paper.semanticScholarUrl && (
                  <a
                    href={paper.semanticScholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border-2 border-primary bg-background text-primary hover:bg-secondary font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-[3px_3px_0px_var(--shadow-color)] hover:shadow-[4px_4px_0px_var(--shadow-color)]"
                  >
                    <span>Semantic Scholar</span>
                    <ExternalLink size={15} />
                  </a>
                )}

                {paper.pdfUrl && paper.pdfUrl !== '#' && (
                  <a
                    href={paper.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border-2 border-primary bg-background text-primary hover:bg-secondary font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-[3px_3px_0px_var(--shadow-color)] hover:shadow-[4px_4px_0px_var(--shadow-color)]"
                  >
                    <Download size={15} />
                    <span>PDF</span>
                  </a>
                )}

                {paper.bibtex && (
                  <button
                    type="button"
                    onClick={() => toggleBibtex(paper.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 border-2 border-primary bg-secondary text-primary hover:bg-primary hover:text-primary-foreground font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-[3px_3px_0px_var(--shadow-color)] hover:shadow-[4px_4px_0px_var(--shadow-color)] cursor-pointer"
                  >
                    <Quote size={15} />
                    <span>{isBibtexOpen ? 'Hide BibTeX' : 'Cite (BibTeX)'}</span>
                  </button>
                )}
              </div>

              {/* Expandable BibTeX Citation Box */}
              {isBibtexOpen && paper.bibtex && (
                <div className="mt-5 p-4 bg-background border-2 border-primary">
                  <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-primary/20">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
                      BibTeX Citation
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyBibtex(paper.id, paper.bibtex)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 border border-primary bg-secondary text-primary hover:bg-primary hover:text-primary-foreground text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {isCopied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="text-xs font-mono text-primary/90 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                    {paper.bibtex}
                  </pre>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
