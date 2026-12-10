import serviceRecords from './data/services.json'
import projectRecords from './data/projects.json'

export const services = serviceRecords

export type Project = {
  slug: string
  title: string
  location?: string
  category?: string
  scope?: string
  description?: string
  images?: { src: string; alt: string }[]
}

// Only add projects to projects.json after the company verifies the details and approves the photographs.
export const projects: Project[] = projectRecords
