"use client"
import { useState } from "react"
import projectsData from "@/data/projects.json"
import { motion } from "framer-motion"
import Stars from "./Stars"
import Modal from "@/components/Modal"

type Project = (typeof projectsData.projects)[number]

interface FeaturedProjectsProps {
  featuredIds: number[]
}

const headingVariants = { 
  hidden: { opacity: 0, x: -50 }, 
  visible: { opacity: 1, x: 0 } 
}

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1 },
}

const getProjectImages = (project: Project) => {
  return Object.entries(project)
    .filter((entry): entry is [string, string] => /^image\d*$/.test(entry[0]) && typeof entry[1] === "string")
    .sort(([left], [right]) => {
      const leftIndex = left === "image" ? 0 : Number(left.slice(5))
      const rightIndex = right === "image" ? 0 : Number(right.slice(5))
      return leftIndex - rightIndex
    })
    .map(([, image]) => image)
}

export default function FeaturedProjects({ featuredIds }: FeaturedProjectsProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  const featuredProjects: Project[] = featuredIds
  .map((id) => projectsData.projects.find((p) => p.id === id))
  .filter((p): p is Project => Boolean(p))

  const selectedProjectImages = selectedProject ? getProjectImages(selectedProject) : []
  const currentProjectImage = selectedProjectImages[selectedImageIndex] || selectedProjectImages[0]

  const openProjectPopup = (project: Project) => {
    setSelectedProject(project)
    setSelectedImageIndex(0)
  }

  const goToPreviousImage = () => {
    setSelectedImageIndex((prev) => (prev === 0 ? selectedProjectImages.length - 1 : prev - 1))
  }

  const goToNextImage = () => {
    setSelectedImageIndex((prev) => (prev === selectedProjectImages.length - 1 ? 0 : prev + 1))
  }

  return (
    <section id="featured" aria-labelledby="featured-projects-heading" className="relative z-10 py-20 px-6 md:px-12 bg-black/0 overflow-hidden">
      
      <Stars count={200} enabled={true} />

      <motion.h2
        id="featured-projects-heading"
        className="text-3xl md:text-4xl font-bold mb-12 text-white"
        variants={headingVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
        transition={{ type: "tween", duration: 0.5 }}
      >
        Featured Projects
      </motion.h2>

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {featuredProjects.map((project, index) => {
          const cardContent = (
            <>
                {/* Image Container */}
                <div className="mb-4 w-full h-48 rounded-lg overflow-hidden border border-cyan-400/20">
                  <motion.img
                    src={project.image || "/images/placeholder.png"}
                    alt={`${project.title} preview image`}
                    className="w-full h-full object-cover"
                    initial={{ scale: 1.5 }}
                    whileHover={{ scale: 1.0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  />
                </div>

                <h3 className="text-xl font-semibold mb-2 text-white tracking-wide">{project.title}</h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  {project.technologies.map((tech, i) => (
                    <span key={i} className="bg-cyan-400/10 text-cyan-300 text-xs px-2 py-1 rounded-full border border-cyan-400/20">{tech}</span>
                  ))}
                </div>

                <details className="mt-auto group">
                  <summary className="list-none cursor-pointer text-cyan-400 font-medium flex justify-end items-center gap-2">
                    <svg className="w-3 h-3 transition-transform duration-200 group-open:rotate-90" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M6 4l8 6-8 6V4z" />
                    </svg>
                    <span>View description</span>
                  </summary>
                  <p className="mt-2 text-white font-bold">{project.description}</p>
                </details>
            </>
          )

          return (
            <motion.li
              key={project.id}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 250, damping: 12, delay: index * 0.1 }}
              className="flex"
            >
              {/* Animated Neon Border Wrapper */}
              <motion.div
                className="relative p-[2px] rounded-xl w-full group"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
              >
                {/* Border Animation */}
                <motion.div
                  className="absolute inset-0 rounded-xl pointer-events-none bg-gradient-to-r from-cyan-400 via-blue-400 to-green-500"
                  initial={{ backgroundPosition: "0% 50%" }}
                  animate={{ backgroundPosition: "100% 50%" }}
                  transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
                  style={{ backgroundSize: "300% 300%", WebkitMask: "linear-gradient(#fff 0 0)" }}
                />

                {project.link === "" ? (
                  <button
                    type="button"
                    onClick={() => openProjectPopup(project)}
                    className="relative flex flex-col justify-start p-6 bg-[#0f111a] rounded-lg w-full h-full text-left shadow-[0_0_15px_rgba(0,255,255,0.2)] hover:shadow-[0_0_25px_rgba(0,255,255,0.4)] transition-all duration-300"
                  >
                    {cardContent}
                  </button>
                ) : (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative flex flex-col justify-start p-6 bg-[#0f111a] rounded-lg w-full h-full shadow-[0_0_15px_rgba(0,255,255,0.2)] hover:shadow-[0_0_25px_rgba(0,255,255,0.4)] transition-all duration-300"
                  >
                    {cardContent}
                  </a>
                )}
              </motion.div>
            </motion.li>
          )
        })}
      </ul>

      <Modal isOpen={!!selectedProject} onClose={() => setSelectedProject(null)}>
        {selectedProject && (
          <div className="w-full h-full px-4 pb-4 pt-3 md:px-6 md:pb-6 md:pt-4 overflow-hidden">
            <div className="flex flex-col h-full">
              <div className="relative flex items-center justify-center min-h-0 flex-1">
                {selectedProjectImages.length > 1 && (
                  <button
                    type="button"
                    onClick={goToPreviousImage}
                    aria-label="Previous image"
                    className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/40 bg-[#0f111a]/80 text-xl text-cyan-300 shadow-[0_0_10px_rgba(0,255,255,0.3)] transition hover:bg-[#0f111a]"
                  >
                    ‹
                  </button>
                )}

                {currentProjectImage ? (
                  <a
                    href={currentProjectImage}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open full-size ${selectedProject.title} image ${selectedImageIndex + 1} in a new tab`}
                    title="Open full-size image in a new tab"
                    className="cursor-zoom-in"
                  >
                    <img
                      src={currentProjectImage}
                      alt={`${selectedProject.title} image ${selectedImageIndex + 1}`}
                      className="max-h-[50vh] sm:max-h-[55vh] md:max-h-[60vh] w-full max-w-4xl object-contain rounded-lg bg-[#0b0d13]"
                    />
                  </a>
                ) : (
                  <div className="flex h-[50vh] w-full items-center justify-center rounded-lg border border-cyan-400/20 bg-[#0b0d13] text-cyan-300">
                    No image available
                  </div>
                )}

                {selectedProjectImages.length > 1 && (
                  <button
                    type="button"
                    onClick={goToNextImage}
                    aria-label="Next image"
                    className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/40 bg-[#0f111a]/80 text-xl text-cyan-300 shadow-[0_0_10px_rgba(0,255,255,0.3)] transition hover:bg-[#0f111a]"
                  >
                    ›
                  </button>
                )}
              </div>

              {selectedProjectImages.length > 1 && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {selectedProjectImages.map((image, index) => (
                    <button
                      key={`${selectedProject.id}-${index}`}
                      type="button"
                      onClick={() => setSelectedImageIndex(index)}
                      aria-label={`Show image ${index + 1}`}
                      className={`h-8 w-8 overflow-hidden rounded-md border transition ${
                        index === selectedImageIndex
                          ? "border-cyan-300 shadow-[0_0_10px_rgba(0,255,255,0.4)]"
                          : "border-cyan-400/40 hover:border-cyan-300"
                      }`}
                    >
                      <img src={image} alt={`Thumbnail ${index + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4 min-h-0 overflow-hidden">
                <h3 className="text-xl md:text-2xl font-bold mb-2">{selectedProject.title}</h3>
                <p className="text-sm md:text-base text-white mb-4">{selectedProject.description}</p>
                {selectedProject.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.technologies.map((tech, index) => (
                      <span
                        key={index}
                        className="bg-cyan-400/10 text-cyan-300 text-xs px-2 py-1 rounded-full border border-cyan-400/20"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}