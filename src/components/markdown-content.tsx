import DOMPurify from 'dompurify'
import { marked } from 'marked'

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div
      class="text-sm leading-7 text-[#4c5a62] [&_a]:font-semibold [&_a]:text-[#2f6f8b] [&_li]:my-1 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5"
      dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(marked.parse(content, { async: false })),
      }}
    />
  )
}
