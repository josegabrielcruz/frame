export interface ArtworkConfig {
  title:            string
  subtitle?:        string
  genre?:           string
  accentColor:      string   // hex, e.g. "#e63946"
  accentOpacity?:   number   // 0–1, controls tint intensity; defaults to 0.4
  backgroundImage?: string   // URL
}

export interface ArtworkSize {
  id:     string
  label:  string
  width:  number
  height: number
  aspect: string   // "16:9" | "1:1" | "2:3"
}

export interface RenderRequest {
  config: ArtworkConfig
  size?:  ArtworkSize['id']   // defaults to 'banner'
}

export interface BatchRenderRequest {
  items: ArtworkConfig[]
  size?: ArtworkSize['id']
}
