const tarifasBase = {
  Honduras: { Agente: { '14x14x14': 65, '16x16x16': 85, '18x18x18': 105, '20x20x20': 145, '22x22x22': 175, '24x24x24': 210 }, Publico: { '14x14x14': 90, '16x16x16': 115, '18x18x18': 140, '20x20x20': 185, '22x22x22': 225, '24x24x24': 270 } },
  Guatemala: { Agente: { '14x14x14': 70, '16x16x16': 90, '18x18x18': 110, '20x20x20': 150, '22x22x22': 180, '24x24x24': 215 }, Publico: { '14x14x14': 95, '16x16x16': 120, '18x18x18': 145, '20x20x20': 190, '22x22x22': 230, '24x24x24': 285 } },
  'El Salvador': { Agente: { '14x14x14': 68, '16x16x16': 88, '18x18x18': 108, '20x20x20': 148, '22x22x22': 178, '24x24x24': 213 }, Publico: { '14x14x14': 93, '16x16x16': 118, '18x18x18': 143, '20x20x20': 188, '22x22x22': 228, '24x24x24': 280 } },
  Nicaragua: { Agente: { '14x14x14': 66, '16x16x16': 86, '18x18x18': 106, '20x20x20': 146, '22x22x22': 176, '24x24x24': 211 }, Publico: { '14x14x14': 91, '16x16x16': 116, '18x18x18': 141, '20x20x20': 186, '22x22x22': 226, '24x24x24': 275 } },
  Colombia: { Agente: 3.0, Publico: 4.25, AgentExpress: 7.0, PublicoExpress: 8.0 },
  Venezuela: { Agente: 100, Publico: 130 }
}

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ success: false })

  try {
    const { pais, tipoTarifa, requiereRecogida, valorDeclarado, solicitaSeguro, tipoCaja, pesoLibras, largo, ancho, alto } = req.body

    let cargoRecogida = requiereRecogida === 'SI' ? 25 : 0
    let costoFlete = 0
    let cargoSeguro = 0
    let detalles = ''

    if (pais === 'Colombia') {
      const peso = pesoLibras || 0
      if (peso <= 110) {
        costoFlete = peso * (tipoTarifa === 'Agente' ? tarifasBase.Colombia.Agente : tarifasBase.Colombia.Publico)
        detalles = `Estándar: ${peso} lbs`
      } else {
        costoFlete = peso * (tipoTarifa === 'Agente' ? tarifasBase.Colombia.AgentExpress : tarifasBase.Colombia.PublicoExpress)
        detalles = `🚀 EXPRESS: ${peso} lbs`
      }
      cargoSeguro = valorDeclarado <= 200 ? valorDeclarado * 0.24 : valorDeclarado * 0.36
    } else if (pais === 'Venezuela') {
      const volumenPulgadas = (largo || 0) * (ancho || 0) * (alto || 0)
      const volumenFt3 = volumenPulgadas / 1728
      
      if (volumenPulgadas > 13824) {
        const margenPublico = tipoTarifa === 'Publico' ? 1.03 : 1.0
        costoFlete = volumenFt3 * 31.5 * margenPublico + 100
        detalles = `Volumen Extra: ${volumenFt3.toFixed(2)} ft³`
      } else {
        costoFlete = tipoTarifa === 'Agente' ? 100 : 130
        detalles = 'Tarifa estándar'
      }
      cargoSeguro = valorDeclarado * 0.05
    } else {
      const volumenPulgadas = (largo || 0) * (ancho || 0) * (alto || 0)
      const volumenFt3 = volumenPulgadas / 1728
      let costoBase = 0

      if (tipoCaja === 'Caja Personalizada') {
        if (volumenPulgadas <= 2744) costoBase = tarifasBase[pais][tipoTarifa]['14x14x14']
        else if (volumenPulgadas <= 4096) costoBase = tarifasBase[pais][tipoTarifa]['16x16x16']
        else if (volumenPulgadas <= 5832) costoBase = tarifasBase[pais][tipoTarifa]['18x18x18']
        else if (volumenPulgadas <= 8000) costoBase = tarifasBase[pais][tipoTarifa]['20x20x20']
        else if (volumenPulgadas <= 10648) costoBase = tarifasBase[pais][tipoTarifa]['22x22x22']
        else if (volumenPulgadas <= 13824) costoBase = tarifasBase[pais][tipoTarifa]['24x24x24']
        else { costoBase = volumenFt3 * 25; detalles = `🚀 Volumen Extra: ${volumenFt3.toFixed(2)} ft³` }
      } else {
        costoBase = tarifasBase[pais][tipoTarifa][tipoCaja]
      }
      costoFlete = costoBase

      if (solicitaSeguro === 'SI') {
        if (valorDeclarado <= 300) cargoSeguro = 30
        else if (valorDeclarado <= 500) cargoSeguro = 40
        else if (valorDeclarado <= 1000) cargoSeguro = 50
        else cargoSeguro = valorDeclarado * 0.06
      }
    }

    const total = cargoRecogida + costoFlete + cargoSeguro
    res.status(200).json({ success: true, data: { recogida: cargoRecogida, flete: costoFlete, seguro: cargoSeguro, total, detalles } })
  } catch (error) {
    res.status(500).json({ success: false, error: 'Error' })
  }
}
