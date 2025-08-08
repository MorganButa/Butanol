"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export default function MemeGenerator() {
  const [loading, setLoading] = useState(false)
  const [memeText, setMemeText] = useState("To The Moon!!!")
  const [imageURL, setImageURL] = useState<string>("/buta5.jpg") // Default image
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const predefinedImages = [
    "/buta1.jpg",
    "/buta2.jpg",
    "/buta3.jpg",
    "/buta4.jpg",
  ]

  const generateMeme = () => {
    setLoading(true)

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.src = imageURL

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      ctx.fillStyle = "white"
      ctx.strokeStyle = "black"
      ctx.lineWidth = 4
      ctx.font = "bold 30px Poppins"
      ctx.textAlign = "center"

      ctx.strokeText(memeText, canvas.width / 2, canvas.height - 30)
      ctx.fillText(memeText, canvas.width / 2, canvas.height - 30)

      setLoading(false)
    }
  }

  const downloadMeme = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement("a")
    link.download = "custom-meme.png"
    link.href = canvas.toDataURL("image/png")
    link.click()
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageURL(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    generateMeme()
  }, [imageURL])

  return (
    <div>
      <div className="w-full max-w-md mx-auto">
        {/* Image selection grid */}
        <div className="flex flex-wrap gap-2 mb-4 justify-center">
          {predefinedImages.map((src, index) => (
            <img
              key={index}
              src={src}
              onClick={() => setImageURL(src)}
              className={`w-16 h-16 object-cover cursor-pointer border-2 ${
                imageURL === src ? "border-green-500" : "border-transparent"
              } rounded`}
              alt={`Meme ${index + 1}`}
            />
          ))}
        </div>

        {/* Canvas preview */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={300}
            className="w-full h-auto rounded-lg border border-green-900/50"
          />

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
              <div className="animate-spin h-8 w-8 border-4 border-green-500 rounded-full border-t-transparent"></div>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-4">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full file:rounded-md file:border file:border-green-700 file:bg-green-800/30 file:text-white file:px-4 file:py-2 file:cursor-pointer"
          />

          <input
            type="text"
            value={memeText}
            onChange={(e) => setMemeText(e.target.value)}
            className="w-full rounded-md border border-green-900 bg-green-900/20 px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Enter meme text"
          />

          <div className="flex gap-2">
            <Button
              onClick={generateMeme}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              Generate
            </Button>
            <Button
              onClick={downloadMeme}
              variant="outline"
              className="border-green-500 text-green-300 hover:bg-green-900/20"
            >
              <Download className="h-4 w-4 mr-2" /> Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
