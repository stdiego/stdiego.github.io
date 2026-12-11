/* =========================================================================
   Contenido del portafolio — Diego Fernando Tulcán Silva
   Edita este archivo para actualizar textos, proyectos y trayectoria.
   Cada texto tiene versión { es, en }.
   ========================================================================= */

window.SITE = {
  contact: {
    email: 'tdiego@unicauca.edu.co',
    phone: '+57 316 618 1266',
    whatsapp: 'https://wa.me/573166181266',
    linkedin: 'https://www.linkedin.com/in/diegotulcan',
    github: 'https://github.com/stdiego',
    credly: 'https://www.credly.com/users/diego-fernando-tulcan-silva',
    cv: 'CV_Diego_Tulcan_ATS_2026.pdf'
  },

  /* ---------------------------------------------------------------------
     Proyectos insignia. `demo` enlaza con una demo interactiva de demos.js
     `domains`: control | software | ai | networks
     --------------------------------------------------------------------- */
  projects: [
    {
      id: 'mpc',
      code: 'MPC-957',
      domains: ['control', 'ai'],
      featured: true,
      kind: { es: 'Investigación · Maestría en Automática', en: 'Research · MSc in Automation' },
      title: {
        es: 'Control predictivo (MPC) para la fermentación del almidón agrio de yuca',
        en: 'Model Predictive Control (MPC) for cassava sour-starch fermentation'
      },
      summary: {
        es: 'Propuesta de investigación para hacer reproducible la acidificación de un proceso artesanal del Cauca, usando la temperatura como variable manipulada.',
        en: 'Research proposal to make the acidification of an artisanal Cauca process reproducible, using temperature as the manipulated variable.'
      },
      problem: {
        es: 'La fermentación espontánea del almidón agrio depende del clima: cada lote acidifica a un ritmo distinto y la calidad final (capacidad de expansión) varía entre productores.',
        en: 'Spontaneous sour-starch fermentation depends on the weather: every batch acidifies at a different rate and final quality (expansion capacity) varies between producers.'
      },
      approach: {
        es: [
          'Identificación experimental del modelo dinámico temperatura → pH.',
          'Trayectoria de referencia construida a partir de al menos 5 lotes sin control.',
          'MPC con restricciones sobre la temperatura, validado en simulación ROS 2 y luego a escala de laboratorio.',
          'Instrumentación propia con ESP32 y sensores de pH y temperatura.',
          'Acidez titulable y capacidad de expansión como verificación de calidad.'
        ],
        en: [
          'Experimental identification of the temperature → pH dynamic model.',
          'Reference trajectory built from at least 5 uncontrolled batches.',
          'Constrained MPC on temperature, validated in a ROS 2 simulation and then at lab scale.',
          'Custom instrumentation with ESP32 plus pH and temperature sensors.',
          'Titratable acidity and expansion capacity as quality verification.'
        ]
      },
      outcome: {
        es: 'Anteproyecto presentado a la Convocatoria 957 de Minciencias (Universidad del Cauca). Los datos de la simulación también alimentan un análisis CRISP-DM por fases.',
        en: 'Proposal submitted to Minciencias Call 957 (Universidad del Cauca). Simulation data also feeds a phase-by-phase CRISP-DM analysis.'
      },
      stack: ['MPC', 'System Identification', 'MATLAB', 'ROS 2', 'ESP32', 'Python', 'CRISP-DM'],
      demo: 'mpc',
      demoNote: {
        es: 'Simulación ilustrativa con un modelo simplificado; no son datos experimentales.',
        en: 'Illustrative simulation with a simplified model; not experimental data.'
      }
    },
    {
      id: 'ar-game',
      code: 'TG-AR',
      domains: ['software', 'ai'],
      featured: true,
      kind: { es: 'Trabajo de grado · Ing. Automática Industrial', en: 'Undergraduate thesis · Industrial Automation Eng.' },
      title: {
        es: 'Juego serio móvil con Realidad Aumentada para enseñar estereoquímica',
        en: 'Mobile AR serious game for teaching stereochemistry'
      },
      summary: {
        es: 'App Unity + Vuforia con mascota virtual y un lazo realimentado que ajusta la dificultad según el desempeño del estudiante.',
        en: 'Unity + Vuforia app with a virtual pet and a feedback loop that tunes difficulty to each student\'s performance.'
      },
      problem: {
        es: 'Visualizar moléculas en 3D y distinguir enantiómeros (R/S) es uno de los puntos más difíciles para estudiantes universitarios de química.',
        en: 'Visualising molecules in 3D and telling enantiomers (R/S) apart is one of the hardest topics for university chemistry students.'
      },
      approach: {
        es: [
          'Visualización 3D híbrida: pantalla + Realidad Aumentada sobre marcadores (Vuforia).',
          'Mascota virtual como hilo conductor de la motivación.',
          'Ajuste adaptativo de dificultad: un lazo de control cuya realimentación es el desempeño del jugador.',
          'Registro de datos de desempeño para análisis.',
          'Evaluación con SUS (usabilidad), IMI (motivación intrínseca) y el comportamiento del mecanismo adaptativo.'
        ],
        en: [
          'Hybrid 3D visualisation: screen + marker-based Augmented Reality (Vuforia).',
          'Virtual pet as the motivational thread.',
          'Adaptive difficulty: a control loop whose feedback is player performance.',
          'Performance data logging for analysis.',
          'Evaluation with SUS (usability), IMI (intrinsic motivation) and the behaviour of the adaptive mechanism.'
        ]
      },
      outcome: {
        es: 'Anteproyecto en revisión (versión 6) en la Universidad del Cauca.',
        en: 'Thesis proposal under review (version 6) at Universidad del Cauca.'
      },
      stack: ['Unity', 'C#', 'Vuforia AR', 'Blender', 'Game Design', 'UX research'],
      demo: 'molecule',
      demoNote: {
        es: 'Arrastra para rotar. Ácido láctico: el carbono quiral se clasifica R o S por reglas CIP.',
        en: 'Drag to rotate. Lactic acid: the chiral carbon is classified R or S using CIP rules.'
      }
    },
    {
      id: 'plc',
      code: 'PLC-58',
      domains: ['control', 'networks'],
      featured: true,
      kind: { es: 'Automatización industrial', en: 'Industrial automation' },
      title: {
        es: 'PLC M-Duino 58+ controlando variadores PowerFlex 4M por Modbus RTU',
        en: 'M-Duino 58+ PLC driving PowerFlex 4M VFDs over Modbus RTU'
      },
      summary: {
        es: 'Integración de PLC industrial, variadores de frecuencia y encoder sobre un bus RS-485.',
        en: 'Industrial PLC, variable-frequency drives and encoder integrated over an RS-485 bus.'
      },
      problem: {
        es: 'Arrancar, detener y regular la velocidad de motores trifásicos desde un PLC de bajo costo, con medición real de velocidad.',
        en: 'Start, stop and regulate three-phase motor speed from a low-cost PLC, with real speed measurement.'
      },
      approach: {
        es: [
          'Configuración del M-Duino 58+ como maestro Modbus RTU sobre RS-485.',
          'Parametrización de los PowerFlex 4M como esclavos: palabra de comando y referencia de frecuencia.',
          'Lectura de encoder para cerrar el lazo de velocidad.',
          'Lógica de arranque/paro con enclavamiento.'
        ],
        en: [
          'M-Duino 58+ configured as Modbus RTU master over RS-485.',
          'PowerFlex 4M drives parameterised as slaves: command word and frequency reference.',
          'Encoder reading to close the speed loop.',
          'Start/stop logic with seal-in.'
        ]
      },
      outcome: {
        es: 'Trabajo sostenido en automatización con PLC, comunicaciones industriales e integración de campo.',
        en: 'Sustained work on PLC automation, industrial communications and field integration.'
      },
      stack: ['PLC', 'Modbus RTU', 'RS-485', 'VFD', 'Encoder', 'Ladder', 'Arduino/C++'],
      demo: 'plc',
      demoNote: {
        es: 'Pulsa START/STOP y mueve la referencia: se genera la trama Modbus RTU real con su CRC-16.',
        en: 'Press START/STOP and move the reference: the real Modbus RTU frame is built with its CRC-16.'
      }
    },
    {
      id: 'event',
      code: 'WEB-EVT',
      domains: ['software'],
      featured: true,
      kind: { es: 'Desarrollo full-stack', en: 'Full-stack development' },
      title: { es: 'EventUniCauca — plataforma de gestión de eventos académicos', en: 'EventUniCauca — academic event management platform' },
      summary: {
        es: 'Aplicación web full-stack para gestionar eventos académicos de la Universidad del Cauca.',
        en: 'Full-stack web application to manage academic events at Universidad del Cauca.'
      },
      problem: {
        es: 'La organización de eventos académicos se gestionaba de forma dispersa, sin un sistema único para publicarlos y administrarlos.',
        en: 'Academic events were managed in a scattered way, without a single system to publish and administer them.'
      },
      approach: {
        es: [
          'API REST modular con NestJS (TypeScript).',
          'Modelo relacional en PostgreSQL.',
          'Frontend en React con Tailwind CSS v4.',
          'Depuración extensiva, implementación de funcionalidades y documentación técnica completa.'
        ],
        en: [
          'Modular REST API with NestJS (TypeScript).',
          'Relational model in PostgreSQL.',
          'React frontend with Tailwind CSS v4.',
          'Extensive debugging, feature implementation and full technical documentation.'
        ]
      },
      outcome: {
        es: 'Plataforma funcional con arquitectura en capas y documentación técnica.',
        en: 'Working platform with layered architecture and technical documentation.'
      },
      stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'React', 'Tailwind CSS v4', 'REST'],
      demo: 'arch'
    },
    {
      id: 'nexora',
      code: 'APP-POS',
      domains: ['software'],
      featured: false,
      kind: { es: 'Móvil multiplataforma', en: 'Cross-platform mobile' },
      title: { es: 'Nexora POS — punto de venta en Kotlin Multiplatform, Android y SwiftUI', en: 'Nexora POS — point of sale in Kotlin Multiplatform, Android and SwiftUI' },
      summary: {
        es: 'El mismo producto construido en tres stacks móviles, con persistencia local y varias iteraciones de diseño de interfaz.',
        en: 'The same product built on three mobile stacks, with local persistence and several UI design iterations.'
      },
      problem: {
        es: 'Los pequeños comercios necesitan un POS simple que funcione sin conexión y en el dispositivo que ya tienen.',
        en: 'Small shops need a simple POS that works offline on the device they already own.'
      },
      approach: {
        es: [
          'Versión Kotlin Multiplatform / Compose Multiplatform con UI compartida.',
          'Versión Android nativa con base de datos Room.',
          'Contraparte iOS en SwiftUI.',
          'Rediseño visual: tema claro, colores planos y acentos vibrantes.'
        ],
        en: [
          'Kotlin Multiplatform / Compose Multiplatform version with shared UI.',
          'Native Android version with a Room database.',
          'iOS counterpart in SwiftUI.',
          'Visual redesign: light theme, flat colours and vibrant accents.'
        ]
      },
      outcome: {
        es: 'Tres implementaciones del mismo dominio: buena base para comparar arquitecturas móviles.',
        en: 'Three implementations of the same domain: a solid basis for comparing mobile architectures.'
      },
      stack: ['Kotlin', 'Compose Multiplatform', 'Android', 'Room', 'Swift', 'SwiftUI'],
      demo: 'pos',
      demoNote: { es: 'Toca los productos para armar una venta.', en: 'Tap products to build a sale.' }
    },
    {
      id: 'vision',
      code: 'CV-YOLO',
      domains: ['ai', 'software'],
      featured: false,
      kind: { es: 'Visión por computador', en: 'Computer vision' },
      title: { es: 'Conteo de bananos por maduración con YOLO11 + ByteTrack', en: 'Banana counting by ripeness with YOLO11 + ByteTrack' },
      summary: {
        es: 'Detector YOLO11n entrenado en Google Colab, con seguimiento multiobjeto ByteTrack para contar sin duplicados.',
        en: 'YOLO11n detector trained on Google Colab, with ByteTrack multi-object tracking to count without duplicates.'
      },
      problem: {
        es: 'Contar fruta en movimiento por estado de maduración: si solo se detecta cuadro a cuadro, el mismo banano se cuenta varias veces.',
        en: 'Counting moving fruit by ripeness: frame-by-frame detection alone counts the same banana many times.'
      },
      approach: {
        es: [
          'Entrenamiento de YOLO11n con un dataset de maduración de bananos.',
          'ByteTrack asocia detecciones de alta y baja confianza para mantener IDs estables, incluso con oclusiones.',
          'Línea virtual de conteo por clase.',
          'Presentación técnica con demostración en vivo.'
        ],
        en: [
          'YOLO11n trained on a banana-ripeness dataset.',
          'ByteTrack associates high- and low-confidence detections to keep stable IDs, even under occlusion.',
          'Virtual counting line per class.',
          'Technical presentation with live demo.'
        ]
      },
      outcome: {
        es: 'Aplicación funcional de detección, seguimiento y conteo.',
        en: 'Working detection, tracking and counting application.'
      },
      stack: ['Python', 'YOLO11', 'ByteTrack', 'Ultralytics', 'OpenCV', 'Google Colab'],
      demo: 'tracking',
      demoNote: {
        es: 'Simulación del principio: cajas punteadas = predicción del tracker durante una oclusión.',
        en: 'Simulation of the principle: dashed boxes = tracker prediction during occlusion.'
      }
    },
    {
      id: 'inverter',
      code: 'PWR-VFD',
      domains: ['control'],
      featured: false,
      kind: { es: 'Electrónica de potencia', en: 'Power electronics' },
      title: { es: 'Inversor trifásico SPWM y variador de frecuencia V/f', en: 'Three-phase SPWM inverter and V/f variable-frequency drive' },
      summary: {
        es: 'Diseño completo de la etapa AC-DC-AC para controlar un motor de inducción, con filtro LC y análisis armónico.',
        en: 'Complete AC-DC-AC stage design to drive an induction motor, with LC filter and harmonic analysis.'
      },
      problem: {
        es: 'Variar la velocidad de un motor de inducción manteniendo baja la distorsión armónica entregada a la carga.',
        en: 'Vary induction-motor speed while keeping the harmonic distortion delivered to the load low.'
      },
      approach: {
        es: [
          'Modelo matemático del inversor y modulación SPWM unipolar y bipolar.',
          'Diseño del filtro LC para llevar el THD por debajo del 5 %.',
          'Análisis espectral por FFT en MATLAB/Simulink.',
          'Lazo V/f y dimensionamiento de IGBTs; comportamiento del motor bajo distintas cargas.'
        ],
        en: [
          'Inverter mathematical model and unipolar/bipolar SPWM modulation.',
          'LC filter design to bring THD below 5 %.',
          'FFT spectral analysis in MATLAB/Simulink.',
          'V/f loop and IGBT sizing; motor behaviour under different loads.'
        ]
      },
      outcome: {
        es: 'Circuitos de potencia dimensionados, esquemas de control PWM y análisis completo del motor.',
        en: 'Sized power circuits, PWM control schematics and a full motor analysis.'
      },
      stack: ['MATLAB', 'Simulink', 'SPWM', 'FFT', 'IGBT', 'V/f control', 'PSIM'],
      demo: 'spwm',
      demoNote: {
        es: 'El THD se calcula en tu navegador con una DFT de la forma de onda generada.',
        en: 'THD is computed in your browser with a DFT of the generated waveform.'
      }
    },
    {
      id: 'network',
      code: 'NET-CCNP',
      domains: ['networks'],
      featured: true,
      kind: { es: 'Redes empresariales', en: 'Enterprise networking' },
      title: { es: 'Redes empresariales jerárquicas con enrutamiento dinámico y alta disponibilidad', en: 'Hierarchical enterprise networks with dynamic routing and high availability' },
      summary: {
        es: 'Topologías de tres capas con OSPF multiárea, EIGRP y BGP, redundancia de gateway y seguridad de acceso.',
        en: 'Three-layer topologies with multi-area OSPF, EIGRP and BGP, gateway redundancy and access security.'
      },
      problem: {
        es: 'Redes corporativas con varias sedes que deben seguir funcionando cuando falla un enlace o un equipo.',
        en: 'Multi-site corporate networks that must keep working when a link or device fails.'
      },
      approach: {
        es: [
          'Diseño jerárquico core / distribución / acceso.',
          'OSPF multiárea, EIGRP y BGP; sumarización y redistribución.',
          'VLAN, STP/RSTP y redundancia HSRP/VRRP.',
          'ACL, NAT/PAT, port-security y 802.1X.',
          'Laboratorios en equipos Cisco, Packet Tracer y GNS3.'
        ],
        en: [
          'Hierarchical core / distribution / access design.',
          'Multi-area OSPF, EIGRP and BGP; summarisation and redistribution.',
          'VLANs, STP/RSTP and HSRP/VRRP redundancy.',
          'ACLs, NAT/PAT, port-security and 802.1X.',
          'Labs on Cisco hardware, Packet Tracer and GNS3.'
        ]
      },
      outcome: {
        es: 'Diplomado de profundización CCNP y diplomado en redes NGN.',
        en: 'CCNP in-depth programme and NGN networks programme.'
      },
      stack: ['Cisco IOS', 'OSPF', 'EIGRP', 'BGP', 'HSRP', 'VLAN', '802.1X', 'GNS3'],
      demo: 'ospf',
      demoNote: {
        es: 'Clic en un router = destino · doble clic = origen · clic en un enlace = falla/restaurar. Abajo, la tabla de enrutamiento del origen (Dijkstra).',
        en: 'Click a router = destination · double-click = source · click a link = fail/restore. Below, the source routing table (Dijkstra).'
      }
    },
    {
      id: 'coastal',
      code: 'IOT-LSTM',
      domains: ['networks', 'ai'],
      featured: true,
      kind: { es: 'Hackathon · IoT + ML', en: 'Hackathon · IoT + ML' },
      title: { es: 'Alerta temprana de erosión costera con LoRaWAN y LSTM', en: 'Coastal-erosion early warning with LoRaWAN and LSTM' },
      summary: {
        es: 'Propuesta para la hackathon JEPIRA: sensores LoRaWAN en Dibulla (La Guajira) y pronóstico con redes LSTM.',
        en: 'JEPIRA hackathon proposal: LoRaWAN sensors in Dibulla (La Guajira) and LSTM forecasting.'
      },
      problem: {
        es: 'Las comunidades costeras de Dibulla pierden terreno frente al mar sin un sistema que anticipe los eventos críticos.',
        en: 'Coastal communities in Dibulla lose land to the sea without a system that anticipates critical events.'
      },
      approach: {
        es: [
          'Red de sensores de largo alcance y bajo consumo (LoRaWAN).',
          'Modelo LSTM para series de tiempo y pronóstico de riesgo.',
          'Canal de alertas integrado con la comunidad.'
        ],
        en: [
          'Long-range, low-power sensor network (LoRaWAN).',
          'LSTM model for time series and risk forecasting.',
          'Alert channel integrated with the community.'
        ]
      },
      outcome: {
        es: 'Propuesta técnica y social completa para competencia de hackathon.',
        en: 'Complete technical and social proposal for a hackathon competition.'
      },
      stack: ['LoRaWAN', 'IoT', 'LSTM', 'Python', 'Time series'],
      demo: 'pipeline'
    }
  ],

  domains: [
    { id: 'all', es: 'Todos', en: 'All' },
    { id: 'control', es: 'Control y automatización', en: 'Control & automation' },
    { id: 'software', es: 'Software', en: 'Software' },
    { id: 'ai', es: 'IA y datos', en: 'AI & data' },
    { id: 'networks', es: 'Redes e IoT', en: 'Networks & IoT' }
  ],

  /* Matriz de habilidades: cada grupo enlaza con etiquetas del stack de proyectos */
  skills: [
    { id: 'ctl', icon: '◐', es: 'Control y automatización', en: 'Control & automation',
      items: ['PID', 'MPC', 'System Identification', 'PLC', 'Ladder', 'SCADA / HMI', 'Modbus RTU', 'VFD', 'Instrumentación ISA-5.1'] },
    { id: 'pwr', icon: '⚡', es: 'Electrónica y embebidos', en: 'Electronics & embedded',
      items: ['ESP32', 'Arduino/C++', 'SPWM', 'IGBT', 'FFT', 'PSIM', 'Proteus', 'KiCad'] },
    { id: 'sw', icon: '{ }', es: 'Desarrollo de software', en: 'Software development',
      items: ['TypeScript', 'NestJS', 'React', 'PostgreSQL', 'Kotlin', 'Swift', 'Unity', 'C#'] },
    { id: 'ai', icon: '◎', es: 'IA, visión y datos', en: 'AI, vision & data',
      items: ['Python', 'YOLO11', 'ByteTrack', 'OpenCV', 'LSTM', 'MATLAB', 'CRISP-DM', 'Hadoop / Spark'] },
    { id: 'net', icon: '⌬', es: 'Redes y ciberseguridad', en: 'Networks & security',
      items: ['OSPF', 'BGP', 'HSRP', 'VLAN', '802.1X', 'LoRaWAN', 'Linux', 'GNS3'] },
    { id: 'tools', icon: '▤', es: 'Simulación e ingeniería', en: 'Simulation & engineering',
      items: ['Simulink', 'ROS 2', 'LabVIEW', 'QGIS / ArcGIS', 'AutoCAD', 'SolidWorks', 'Blender'] }
  ],

  timeline: [
    { type: 'work', when: { es: 'Actual', en: 'Current' },
      title: { es: 'Docente de Tecnología y Robótica', en: 'Technology & Robotics Teacher' },
      org: 'Colegio San Nicolás · Popayán',
      text: { es: 'Diseño de guías, evaluaciones y proyectos de robótica para educación básica y media.', en: 'Design of guides, assessments and robotics projects for primary and secondary school.' } },
    { type: 'work', when: { es: 'Ene 2022 — Nov 2023', en: 'Jan 2022 — Nov 2023' },
      title: { es: 'Control y aseguramiento de calidad', en: 'Quality Control & Assurance' },
      org: 'Empresa de Servicios Públicos de Leiva E.S.P.',
      text: { es: 'Gestión de calidad del agua, digitalización de información técnica y soporte operativo a infraestructura crítica.', en: 'Water-quality management, digitisation of technical information and operational support for critical infrastructure.' } },
    { type: 'work', when: { es: 'Feb — Nov 2021', en: 'Feb — Nov 2021' },
      title: { es: 'Docente de Ciencias Exactas', en: 'Exact Sciences Teacher' },
      org: 'Colegio Generación de Conquista',
      text: { es: 'Planeación académica, liderazgo de grupo y herramientas educativas digitales.', en: 'Academic planning, group leadership and digital teaching tools.' } },
    { type: 'edu', when: { es: '2018 — 2026', en: '2018 — 2026' },
      title: { es: 'Ingeniería en Automática Industrial', en: 'Industrial Automation Engineering' },
      org: 'Universidad del Cauca',
      text: { es: 'Último semestre, trabajo de grado en curso. Énfasis en control automático, instrumentación y electrónica de potencia.', en: 'Final semester, thesis in progress. Focus on automatic control, instrumentation and power electronics.' } },
    { type: 'edu', when: { es: 'En curso', en: 'In progress' },
      title: { es: 'Ingeniería de Sistemas', en: 'Systems Engineering' },
      org: 'Universidad Santiago de Cali',
      text: { es: 'Sexto semestre. Desarrollo de software, arquitectura, ciberseguridad y redes.', en: 'Sixth semester. Software development, architecture, cybersecurity and networks.' } },
    { type: 'edu', when: { es: '2024', en: '2024' },
      title: { es: 'Diplomado en Pedagogía para Profesionales No Licenciados', en: 'Diploma in Pedagogy for Non-Licensed Professionals' },
      org: 'Politécnico de Colombia',
      text: { es: 'Formación pedagógica para la docencia en tecnología.', en: 'Teaching training for technology education.' } },
    { type: 'edu', when: { es: '2016 — 2018', en: '2016 — 2018' },
      title: { es: 'Técnico en Sistemas', en: 'Systems Technician' },
      org: 'Politécnico de la Cordillera Occidental',
      text: { es: 'Base en soporte, redes y programación.', en: 'Foundation in IT support, networking and programming.' } }
  ],

  certs: [
    { tag: 'CISCO', es: 'Diplomado de profundización CCNP', en: 'CCNP in-depth programme', sub: 'Enterprise Core & Advanced Routing' },
    { tag: 'CISCO', es: 'Junior Cybersecurity Analyst', en: 'Junior Cybersecurity Analyst', sub: 'Cisco Networking Academy' },
    { tag: 'NGN', es: 'Diplomado en redes de nueva generación', en: 'Next-Generation Networks programme', sub: 'Acceso y transporte NGN' },
    { tag: 'LINUX', es: 'Diplomado en Linux', en: 'Linux programme', sub: 'Administración de sistemas open source' },
    { tag: 'ISO', es: 'ISO/IEC 17025:2017', en: 'ISO/IEC 17025:2017', sub: 'Metrología y calidad de laboratorios' },
    { tag: 'MINTIC', es: 'Machine Learning e IA', en: 'Machine Learning & AI', sub: 'Ciencia de datos · MinTIC' }
  ]
};

/* ---------------------------------------------------------------------
   Textos de interfaz
   --------------------------------------------------------------------- */
window.I18N = {
  es: {
    'nav.work': 'Proyectos', 'nav.skills': 'Habilidades', 'nav.path': 'Trayectoria', 'nav.contact': 'Contacto',
    'nav.cmd': 'Comandos',
    'hero.eyebrow': 'Ingeniero en Automática Industrial · Ingeniería de Sistemas',
    'hero.lead': 'Conecto el mundo físico con el software: control de procesos, automatización industrial, visión por computador y aplicaciones full-stack.',
    'hero.rotate': ['controladores predictivos.', 'PLC que hablan Modbus.', 'apps full-stack.', 'modelos de visión.', 'redes que no se caen.'],
    'hero.build': 'Diseño',
    'hero.cta1': 'Ver proyectos', 'hero.cta2': 'Descargar CV',
    'hero.status': 'Disponible · Popayán, Colombia · Presencial / remoto',
    'loop.title': 'LAZO-01 · Control PID en vivo',
    'loop.hint': 'Arrastra la línea ámbar (setpoint) o ajusta las ganancias.',
    'loop.dist': 'Perturbación', 'loop.reset': 'Reiniciar',
    'loop.overshoot': 'Sobrepico',
    'stats.flag': 'proyectos insignia', 'stats.deg': 'ingenierías', 'stats.dom': 'dominios técnicos', 'stats.demo': 'demos interactivas',
    'work.kicker': '01 — Proyectos insignia',
    'work.title': 'Trabajo seleccionado',
    'work.lead': 'Nueve proyectos elegidos por su profundidad técnica y su cercanía a problemas reales de industria. Abre cualquiera para ver el caso completo y probar su demo.',
    'work.open': 'Ver caso + demo', 'work.empty': 'Ningún proyecto usa esa tecnología todavía.',
    'work.filtered': 'Filtrando por', 'work.clear': 'Quitar filtro',
    'case.problem': 'Problema', 'case.approach': 'Enfoque', 'case.outcome': 'Resultado', 'case.stack': 'Stack',
    'case.demo': 'Demo interactiva', 'case.prev': 'Anterior', 'case.next': 'Siguiente', 'case.close': 'Cerrar',
    'skills.kicker': '02 — Habilidades', 'skills.title': 'Caja de herramientas',
    'skills.lead': 'Haz clic en una tecnología para ver en qué proyectos la apliqué.',
    'path.kicker': '03 — Trayectoria', 'path.title': 'Experiencia y formación',
    'path.all': 'Todo', 'path.work': 'Experiencia', 'path.edu': 'Formación',
    'certs.title': 'Certificaciones y diplomados',
    'contact.kicker': '04 — Contacto', 'contact.title': '¿Construimos algo juntos?',
    'contact.lead': 'Busco retos en automatización, control, integración IT/OT y desarrollo de software. Escríbeme o abre la terminal.',
    'contact.copy': 'Copiar correo', 'contact.copied': 'Correo copiado',
    'term.welcome': 'Escribe <b>help</b> para ver los comandos.',
    'footer.made': 'Hecho a mano con HTML, CSS y JavaScript — sin frameworks.',
    'palette.ph': 'Busca un proyecto, sección o acción…',
    'palette.go': 'Ir a', 'palette.open': 'Abrir', 'palette.act': 'Acción',
    'lang.switched': 'Idioma: Español'
  },
  en: {
    'nav.work': 'Work', 'nav.skills': 'Skills', 'nav.path': 'Journey', 'nav.contact': 'Contact',
    'nav.cmd': 'Commands',
    'hero.eyebrow': 'Industrial Automation Engineer · Systems Engineering',
    'hero.lead': 'I connect the physical world with software: process control, industrial automation, computer vision and full-stack applications.',
    'hero.rotate': ['predictive controllers.', 'PLCs that speak Modbus.', 'full-stack apps.', 'vision models.', 'networks that stay up.'],
    'hero.build': 'I design',
    'hero.cta1': 'See projects', 'hero.cta2': 'Download CV',
    'hero.status': 'Available · Popayán, Colombia · On-site / remote',
    'loop.title': 'LOOP-01 · Live PID control',
    'loop.hint': 'Drag the amber line (setpoint) or tune the gains.',
    'loop.dist': 'Disturbance', 'loop.reset': 'Reset',
    'loop.overshoot': 'Overshoot',
    'stats.flag': 'flagship projects', 'stats.deg': 'engineering degrees', 'stats.dom': 'technical domains', 'stats.demo': 'interactive demos',
    'work.kicker': '01 — Flagship projects',
    'work.title': 'Selected work',
    'work.lead': 'Nine projects chosen for their technical depth and closeness to real industry problems. Open any of them to read the full case and try its demo.',
    'work.open': 'Case + demo', 'work.empty': 'No project uses that technology yet.',
    'work.filtered': 'Filtering by', 'work.clear': 'Clear filter',
    'case.problem': 'Problem', 'case.approach': 'Approach', 'case.outcome': 'Outcome', 'case.stack': 'Stack',
    'case.demo': 'Interactive demo', 'case.prev': 'Previous', 'case.next': 'Next', 'case.close': 'Close',
    'skills.kicker': '02 — Skills', 'skills.title': 'Toolbox',
    'skills.lead': 'Click a technology to see which projects I applied it in.',
    'path.kicker': '03 — Journey', 'path.title': 'Experience & education',
    'path.all': 'All', 'path.work': 'Experience', 'path.edu': 'Education',
    'certs.title': 'Certifications & programmes',
    'contact.kicker': '04 — Contact', 'contact.title': 'Shall we build something?',
    'contact.lead': 'I\'m looking for challenges in automation, control, IT/OT integration and software development. Email me or open the terminal.',
    'contact.copy': 'Copy email', 'contact.copied': 'Email copied',
    'term.welcome': 'Type <b>help</b> to list commands.',
    'footer.made': 'Hand-built with HTML, CSS and JavaScript — no frameworks.',
    'palette.ph': 'Search a project, section or action…',
    'palette.go': 'Go to', 'palette.open': 'Open', 'palette.act': 'Action',
    'lang.switched': 'Language: English'
  }
};
