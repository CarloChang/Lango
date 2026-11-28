import type { MDXComponents } from 'mdx/types'
import { Note } from './Note'
import { Say, SayRow, SayWord } from './Say'
import { StrokeDemo } from './StrokeDemo'
import { Term } from './Term'
import { ToneChart } from './ToneChart'
import { VisualExample, VisualExamples } from './VisualExample'

/** Components available inside lesson MDX files. */
export const mdxComponents: MDXComponents = {
  Note,
  Say,
  SayRow,
  SayWord,
  StrokeDemo,
  Term,
  ToneChart,
  VisualExample,
  VisualExamples,
  // GFM tables can be wider than a phone: let them scroll sideways inside the article.
  table: (props) => (
    <div className="not-prose -mx-4 my-4 overflow-x-auto px-4">
      <table {...props} className="w-full border-collapse text-sm [&_td]:border-b [&_td]:px-2 [&_td]:py-2 [&_th]:border-b-2 [&_th]:px-2 [&_th]:py-2 [&_th]:text-left" />
    </div>
  ),
}
