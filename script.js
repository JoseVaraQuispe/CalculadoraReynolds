document.addEventListener('DOMContentLoaded', () => {
    // Definición de fluidos estándar
    const fluids = {
        water: { density: 998, viscosity: 0.001002 },
        oil: { density: 890, viscosity: 0.29 },
        air: { density: 1.225, viscosity: 0.0000181 },
        gasoline: { density: 680, viscosity: 0.000292 }
    };

    // Elementos del DOM
    const fluidSelect = document.getElementById('fluidSelect');
    const inputDensity = document.getElementById('density');
    const inputVelocity = document.getElementById('velocity');
    const inputDiameter = document.getElementById('diameter');
    const inputViscosity = document.getElementById('viscosity');
    
    const btnCalculate = document.getElementById('btnCalculate');
    const btnReset = document.getElementById('btnReset');
    
    const resultContainer = document.getElementById('resultContainer');
    const reValueText = document.getElementById('reValue');
    const flowTypeBox = document.getElementById('flowType');
    const statusBox = document.getElementById('statusBox');
    const gaugeMarker = document.getElementById('gaugeMarker');
    const errorMsg = document.getElementById('errorMsg');

    // Manejar cambio de fluido
    fluidSelect.addEventListener('change', (e) => {
        const selected = e.target.value;
        if (fluids[selected]) {
            inputDensity.value = fluids[selected].density;
            inputViscosity.value = fluids[selected].viscosity;
            // Quitamos error si existía al rellenar datos correctos
            hideError();
        } else {
            // Si es personalizado, opcionalmente podríamos limpiar o dejar como está
            // Lo dejamos como está para permitir edición
        }
    });

    // Detectar edición manual para cambiar el select a "Personalizado"
    const inputs = [inputDensity, inputViscosity];
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            // Solo cambiar a personalizado si el valor actual no coincide con el seleccionado
            const currentFluid = fluidSelect.value;
            if (currentFluid !== 'custom' && fluids[currentFluid]) {
                if (parseFloat(input.value) !== fluids[currentFluid].density && 
                    parseFloat(input.value) !== fluids[currentFluid].viscosity) {
                    fluidSelect.value = 'custom';
                }
            }
        });
    });

    // Función Calcular
    btnCalculate.addEventListener('click', () => {
        hideError();

        // Obtener valores
        const rho = parseFloat(inputDensity.value);
        const v = parseFloat(inputVelocity.value);
        const D = parseFloat(inputDiameter.value);
        const mu = parseFloat(inputViscosity.value);

        // Validaciones
        if (isNaN(rho) || isNaN(v) || isNaN(D) || isNaN(mu)) {
            showError("Por favor, completa todos los campos numéricos.");
            return;
        }

        if (rho < 0 || v < 0 || D < 0 || mu < 0) {
            showError("Los valores no pueden ser negativos.");
            return;
        }

        if (mu === 0) {
            showError("La viscosidad no puede ser cero (división por cero).");
            return;
        }

        // Cálculo de Reynolds
        const Re = (rho * v * D) / mu;

        // Mostrar Resultado
        displayResult(Re);
    });

    // Función Restablecer
    btnReset.addEventListener('click', () => {
        document.getElementById('reynoldsForm').reset();
        resultContainer.classList.add('hidden');
        hideError();
        fluidSelect.value = 'custom';
    });

    // Lógica de visualización
    function displayResult(Re) {
        resultContainer.classList.remove('hidden');
        
        // Formatear número (máximo 2 decimales, usar notación científica si es muy grande)
        if (Re > 100000) {
            reValueText.textContent = Re.toExponential(2);
        } else {
            reValueText.textContent = Re.toFixed(2);
        }

        let type = "";
        let color = "";
        
        // Lógica Semáforo
        if (Re < 2000) {
            type = "Flujo Laminar";
            color = "var(--color-laminar)";
        } else if (Re >= 2000 && Re <= 4000) {
            type = "Transición";
            color = "var(--color-transition)";
        } else {
            type = "Flujo Turbulento";
            color = "var(--color-turbulent)";
        }

        flowTypeBox.textContent = type;
        statusBox.style.backgroundColor = color;

        // Actualizar posición del Gauge (Barra)
        updateGauge(Re);
    }

    function updateGauge(Re) {
        // Mapear Re a un porcentaje (0% a 100%)
        // La barra tiene 3 secciones iguales visualmente (33.3% cada una)
        // 0 - 33%  => Re: 0 - 2000
        // 33 - 66% => Re: 2000 - 4000
        // 66 - 100% => Re: 4000 - 10000 (Tope visual)
        
        let percentage = 0;

        if (Re <= 2000) {
            // Mapear 0-2000 a 0-33.33%
            percentage = (Re / 2000) * 33.33;
        } else if (Re <= 4000) {
            // Mapear 2000-4000 a 33.33-66.66%
            percentage = 33.33 + ((Re - 2000) / 2000) * 33.33;
        } else {
            // Mapear 4000-10000 a 66.66-100%
            // Si es mayor a 10000, se queda en 100%
            const maxReVisual = 10000; 
            const cappedRe = Math.min(Re, maxReVisual);
            percentage = 66.66 + ((cappedRe - 4000) / (maxReVisual - 4000)) * 33.33;
        }

        // Limitar entre 0 y 100 por seguridad
        percentage = Math.max(0, Math.min(100, percentage));

        gaugeMarker.style.left = `${percentage}%`;
    }

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
        resultContainer.classList.add('hidden');
    }

    function hideError() {
        errorMsg.classList.add('hidden');
    }
});