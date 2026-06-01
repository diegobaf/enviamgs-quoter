import { useState, useEffect } from 'react'
import Head from 'next/head'

export default function Home() {
  const [formData, setFormData] = useState({
    pais: 'Honduras',
    tipoTarifa: 'Publico',
    requiereRecogida: 'NO',
    valorDeclarado: 100,
    solicitaSeguro: 'NO',
    tipoCaja: 'Caja Personalizada',
    pesoLibras: '',
    largo: 23,
    ancho: 23,
    alto: 23,
  })

  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [mostrarMedidas, setMostrarMedidas] = useState(true)
  const [mostrarPeso, setMostrarPeso] = useState(false)

  useEffect(() => {
    if (formData.pais === 'Colombia') {
      setMostrarPeso(true)
      setMostrarMedidas(false)
    } else {
      setMostrarMedidas(true)
      setMostrarPeso(false)
    }
  }, [formData.pais])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCalcular = async () => {
    setCargando(true)
    try {
      const response = await fetch('/api/cotizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pesoLibras: formData.pesoLibras ? parseInt(formData.pesoLibras) : 0,
          largo: formData.largo ? parseInt(formData.largo) : 0,
          ancho: formData.ancho ? parseInt(formData.ancho) : 0,
          alto: formData.alto ? parseInt(formData.alto) : 0,
          valorDeclarado: parseInt(formData.valorDeclarado),
        }),
      })

      const data = await response.json()
      if (data.success) {
        setResultado(data.data)
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      alert('Error en la conexión')
    } finally {
      setCargando(false)
    }
  }

  const handleLimpiar = () => {
    setFormData({
      pais: 'Honduras',
      tipoTarifa: 'Publico',
      requiereRecogida: 'NO',
      valorDeclarado: 100,
      solicitaSeguro: 'NO',
      tipoCaja: 'Caja Personalizada',
      pesoLibras: '',
      largo: 23,
      ancho: 23,
      alto: 23,
    })
    setResultado(null)
  }

  return (
    <>
      <Head>
        <title>Cotizador ENVIA MGS</title>
        <meta name="description" content="Cotizador de Envíos - ENVIA MGS" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="container">
        <header className="header">
          <div className="headerContent">
            <div>
              <h1>ENVIA MGS</h1>
              <p className="subtitle">Cotizador de Envíos Internacional</p>
            </div>
            <a href="https://wa.me/+50000000000" target="_blank" rel="noopener noreferrer" className="whatsappBtn">
              📞 Soporte
            </a>
          </div>
        </header>

        <main className="main">
          <div className="gridContainer">
            <section className="formSection">
              <h2>📋 Información del Envío</h2>

              <div className="formGroup">
                <label>País Destino</label>
                <select name="pais" value={formData.pais} onChange={handleInputChange}>
                  <option value="Honduras">Honduras</option>
                  <option value="Guatemala">Guatemala</option>
                  <option value="El Salvador">El Salvador</option>
                  <option value="Nicaragua">Nicaragua</option>
                  <option value="Colombia">Colombia</option>
                  <option value="Venezuela">Venezuela</option>
                </select>
              </div>

              <div className="formGroup">
                <label>Tipo de Tarifa</label>
                <select name="tipoTarifa" value={formData.tipoTarifa} onChange={handleInputChange}>
                  <option value="Publico">Público</option>
                  <option value="Agente">Agente</option>
                </select>
              </div>

              <div className="formGroup">
                <label>¿Requiere Recolección?</label>
                <select name="requiereRecogida" value={formData.requiereRecogida} onChange={handleInputChange}>
                  <option value="NO">No</option>
                  <option value="SI">Sí (+$25 USD)</option>
                </select>
              </div>

              <div className="formGroup">
                <label>Valor Declarado (USD)</label>
                <input type="number" name="valorDeclarado" value={formData.valorDeclarado} onChange={handleInputChange} min="0" />
              </div>

              {(formData.pais !== 'Colombia' && formData.pais !== 'Venezuela') && (
                <div className="formGroup">
                  <label>¿Solicita Seguro?</label>
                  <select name="solicitaSeguro" value={formData.solicitaSeguro} onChange={handleInputChange}>
                    <option value="NO">No</option>
                    <option value="SI">Sí</option>
                  </select>
                </div>
              )}

              {formData.pais !== 'Colombia' && (
                <div className="formGroup">
                  <label>Tipo de Envío</label>
                  <select name="tipoCaja" value={formData.tipoCaja} onChange={handleInputChange}>
                    <option value="Caja Personalizada">Caja Personalizada</option>
                    <option value="14x14x14">Estándar 14x14x14</option>
                    <option value="16x16x16">Estándar 16x16x16</option>
                    <option value="18x18x18">Estándar 18x18x18</option>
                    <option value="20x20x20">Estándar 20x20x20</option>
                    <option value="22x22x22">Estándar 22x22x22</option>
                    <option value="24x24x24">Estándar 24x24x24</option>
                  </select>
                </div>
              )}

              {mostrarMedidas && (
                <div className="medidasGroup">
                  <h3>Medidas Personalizadas (pulgadas)</h3>
                  <div className="threeCols">
                    <div className="formGroup">
                      <label>Largo</label>
                      <input type="number" name="largo" value={formData.largo} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="formGroup">
                      <label>Ancho</label>
                      <input type="number" name="ancho" value={formData.ancho} onChange={handleInputChange} min="0" />
                    </div>
                    <div className="formGroup">
                      <label>Alto</label>
                      <input type="number" name="alto" value={formData.alto} onChange={handleInputChange} min="0" />
                    </div>
                  </div>
                </div>
              )}

              {mostrarPeso && (
                <div className="formGroup">
                  <label>Peso en Libras</label>
                  <input type="number" name="pesoLibras" value={formData.pesoLibras} onChange={handleInputChange} placeholder="Ingrese el peso" min="0" />
                </div>
              )}

              <div className="buttonGroup">
                <button className="calcularBtn" onClick={handleCalcular} disabled={cargando}>
                  {cargando ? 'Calculando...' : 'Calcular Cotización'}
                </button>
                <button className="limpiarBtn" onClick={handleLimpiar} disabled={cargando}>
                  Limpiar
                </button>
              </div>
            </section>

            <section className="resultSection">
              <h2>💰 Resumen de Cotización</h2>
              {resultado ? (
                <div className="resultBox">
                  <div className="resultRow">
                    <span>Recolección:</span>
                    <span className="amount">${resultado.recogida.toFixed(2)}</span>
                  </div>
                  <div className="resultRow">
                    <span>Flete Base:</span>
                    <span className="amount">${resultado.flete.toFixed(2)}</span>
                  </div>
                  <div className="resultRow">
                    <span>Seguros/Impuestos:</span>
                    <span className="amount">${resultado.seguro.toFixed(2)}</span>
                  </div>
                  <div className="resultRowTotal">
                    <span>TOTAL A COBRAR:</span>
                    <span>${resultado.total.toFixed(2)}</span>
                  </div>
                  <div className="detallesBox">
                    <p>{resultado.detalles}</p>
                  </div>
                </div>
              ) : (
                <div className="emptyState">
                  <p>Ingresa los datos y calcula tu cotización</p>
                </div>
              )}
            </section>
          </div>
        </main>

        <footer className="footer">
          <p>© 2024 ENVIA MGS - Versión 1.0</p>
        </footer>
      </div>
    </>
  )
}
