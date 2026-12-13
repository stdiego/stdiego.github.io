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
    cv: 'CV_Diego_Tulcan_ATS_2026.pdf',
    repoBase: 'https://github.com/stdiego/'
  },

  /* ---------------------------------------------------------------------
     Proyectos insignia. `demo` enlaza con una demo interactiva de demos.js
     `domains`: control | software | ai | networks
     --------------------------------------------------------------------- */
  projects: [
    {
      id: 'robot',
      code: 'ROS2-FR5',
      repo: 'ROS2-Guia9',
      domains: ['control'],
      featured: true,
      kind: { es: 'Robótica · ROS 2 Humble', en: 'Robotics · ROS 2 Humble' },
      title: { es: 'Control seguro y trayectorias del robot colaborativo Fairino FR5 en ROS 2', en: 'Safe control and trajectories for the Fairino FR5 collaborative robot in ROS 2' },
      summary: {
        es: 'Workspace ROS 2 para mover un brazo industrial real: cinemática inversa analítica, trayectorias circulares y rutas enseñadas a mano, todo pasando por un puente de seguridad.',
        en: 'ROS 2 workspace to drive a real industrial arm: analytical inverse kinematics, circular trajectories and hand-taught paths, all routed through a safety bridge.'
      },
      problem: {
        es: 'En el laboratorio de la Universidad del Cauca, un comando mal calculado puede mover el robot FR5 fuera de su zona segura. Los nodos de trayectoria no debían hablar directo con el controlador.',
        en: 'In the Universidad del Cauca lab, a badly computed command can move the FR5 robot out of its safe zone. Trajectory nodes must never talk directly to the controller.'
      },
      approach: {
        es: [
          'Arquitectura en capas: nodos de trayectoria → puente de seguridad (an5_puente) → driver oficial fr_ros2 → robot por TCP.',
          'El puente valida cada comando: velocidad máxima, salto articular máximo, límites articulares y caja de trabajo 3D visible en RViz.',
          'Modelo DH del FR5 con cinemática inversa analítica de 8 ramas, calibrada para una herramienta de 100 mm.',
          'Trayectorias predefinidas (home, círculo en el plano XZ, cuadrado) y flujo de enseñanza manual: capturar → procesar/suavizar → reproducir.',
          'Simulador propio (puente_falso.py) para ensayar sin robot e inyectar fallas que validan los mecanismos de seguridad.'
        ],
        en: [
          'Layered architecture: trajectory nodes → safety bridge (an5_puente) → official fr_ros2 driver → robot over TCP.',
          'The bridge validates every command: max speed, max joint jump, joint limits and a 3D work box shown in RViz.',
          'FR5 DH model with 8-branch analytical inverse kinematics, calibrated for a 100 mm tool.',
          'Predefined trajectories (home, circle in the XZ plane, square) and a hand-teaching flow: capture → process/smooth → replay.',
          'Custom simulator (puente_falso.py) to rehearse without the robot and inject faults that test the safety mechanisms.'
        ]
      },
      outcome: {
        es: 'Trayectorias registradas en el robot real (círculos de 30 mm y 3 mm, ruta manual de 75 muestras) y guía de laboratorio paso a paso.',
        en: 'Trajectories recorded on the real robot (30 mm and 3 mm circles, 75-sample hand path) and a step-by-step lab guide.'
      },
      stack: ['ROS 2', 'Python', 'Inverse kinematics', 'RViz', 'Robótica industrial', 'Linux'],
      demo: 'robot',
      demoNote: {
        es: 'Brazo planar simplificado. Inyecta una falla y observa cómo el puente de seguridad rechaza el comando.',
        en: 'Simplified planar arm. Inject a fault and watch the safety bridge reject the command.'
      }
    },
    {
      id: 'vision',
      code: 'CV-YOLO',
      repo: 'bananas',
      domains: ['ai'],
      featured: true,
      kind: { es: 'Visión por computador', en: 'Computer vision' },
      title: { es: 'Contador de bananos por maduración con YOLO11 + ByteTrack', en: 'Banana ripeness counter with YOLO11 + ByteTrack' },
      summary: {
        es: 'App web en Streamlit que detecta bananos, los sigue entre cuadros y cuenta cuántos de cada estado de maduración cruzan una línea, desde video o cámara en vivo.',
        en: 'Streamlit web app that detects bananas, tracks them across frames and counts how many of each ripeness stage cross a line, from video or live camera.'
      },
      problem: {
        es: 'Contar fruta en movimiento por estado de maduración: si solo se detecta cuadro a cuadro, el mismo banano se cuenta muchas veces y su clase "parpadea".',
        en: 'Counting moving fruit by ripeness: frame-by-frame detection counts the same banana many times and its class "flickers".'
      },
      approach: {
        es: [
          'Detector YOLO11n entrenado en Colab con 6 clases: unripe, freshunripe, freshripe, ripe, overripe y rotten.',
          'Seguimiento con ByteTrack o BoT-SORT; ByteTrack recupera cajas de baja confianza (0,1–0,25) en su segunda asociación.',
          'La clase final de cada banano se decide por voto mayoritario a lo largo de su trayectoria.',
          'Dos modos: subir video (descarga el video anotado y los CSV) y cámara en vivo por WebRTC.',
          'Línea de conteo configurable en posición y dirección; desplegable en Streamlit Community Cloud.'
        ],
        en: [
          'YOLO11n detector trained on Colab with 6 classes: unripe, freshunripe, freshripe, ripe, overripe and rotten.',
          'Tracking with ByteTrack or BoT-SORT; ByteTrack recovers low-confidence boxes (0.1–0.25) in its second association.',
          'Each banana\'s final class is decided by majority vote along its track.',
          'Two modes: video upload (download annotated video and CSVs) and live camera over WebRTC.',
          'Configurable counting line position and direction; deployable on Streamlit Community Cloud.'
        ]
      },
      outcome: {
        es: 'Aplicación funcional de detección, seguimiento y conteo con exportación de resultados.',
        en: 'Working detection, tracking and counting app with result export.'
      },
      stack: ['Python', 'YOLO11', 'ByteTrack', 'Ultralytics', 'OpenCV', 'Streamlit', 'WebRTC'],
      demo: 'tracking',
      demoNote: {
        es: 'Simulación del principio: las cajas punteadas son la predicción del tracker mientras el banano está oculto.',
        en: 'Simulation of the principle: dashed boxes are the tracker\'s prediction while the banana is hidden.'
      }
    },
    {
      id: 'event',
      code: 'WEB-EVT',
      repo: 'Proyecto-Eventos',
      domains: ['software'],
      featured: false,
      kind: { es: 'Desarrollo full-stack', en: 'Full-stack development' },
      title: { es: 'Plataforma de gestión de eventos académicos (React 19 + NestJS)', en: 'Academic event management platform (React 19 + NestJS)' },
      summary: {
        es: 'Aplicación full-stack para publicar seminarios, talleres y conferencias, gestionar inscripciones y controlar la asistencia, con roles y autenticación JWT.',
        en: 'Full-stack app to publish seminars, workshops and conferences, manage registrations and track attendance, with roles and JWT authentication.'
      },
      problem: {
        es: 'La organización de eventos académicos en la Universidad del Cauca se manejaba de forma dispersa, sin control de cupos ni de asistencia.',
        en: 'Academic events at Universidad del Cauca were managed in a scattered way, without capacity or attendance control.'
      },
      approach: {
        es: [
          'Backend NestJS + TypeORM sobre PostgreSQL, con documentación Swagger interactiva.',
          'Autenticación JWT y dos roles: participante y administrador.',
          'API REST: eventos (CRUD con cupo), inscripciones, "mis inscripciones", inscritos por evento, estadísticas y marcado de asistencia.',
          'Frontend React 19 + Tailwind CSS v4 + Vite.'
        ],
        en: [
          'NestJS + TypeORM backend on PostgreSQL, with interactive Swagger docs.',
          'JWT authentication and two roles: participant and administrator.',
          'REST API: events (CRUD with capacity), registrations, "my registrations", attendees per event, statistics and attendance marking.',
          'React 19 + Tailwind CSS v4 + Vite frontend.'
        ]
      },
      outcome: {
        es: 'El repositorio con más historia del grupo: 21 commits, backend y frontend separados y documentación de la API.',
        en: 'The repository with the longest history in this set: 21 commits, separate backend and frontend, and API docs.'
      },
      stack: ['NestJS', 'TypeORM', 'PostgreSQL', 'JWT', 'React', 'Tailwind CSS v4', 'Vite', 'Swagger'],
      demo: 'arch'
    },
    {
      id: 'icd',
      code: 'DATA-ICD',
      repo: 'ICD-SOIL',
      domains: ['ai', 'data'],
      featured: false,
      kind: { es: 'Ciencia de datos · Concurso 2025', en: 'Data science · 2025 contest' },
      title: { es: 'ICD Soil — índice de calidad del dato para suelos agrícolas de Colombia', en: 'ICD Soil — data quality index for Colombian agricultural soils' },
      summary: {
        es: 'Plataforma analítica sobre datos abiertos de laboratorio de suelos: detecta anomalías, mide la confiabilidad de cada variable y la visualiza por región.',
        en: 'Analytics platform on open soil-lab data: it detects anomalies, measures how reliable each variable is and maps it by region.'
      },
      problem: {
        es: 'Los resultados de análisis de suelos en datos.gov.co tienen registros incompletos, valores extremos e inconsistencias, y así es difícil confiar en ellos para decidir la fertilización.',
        en: 'Soil-analysis results on datos.gov.co have incomplete records, extreme values and inconsistencies, which makes them hard to trust for fertilisation decisions.'
      },
      approach: {
        es: [
          'Limpieza, normalización y validación de la base oficial de datos.gov.co.',
          'Detección de anomalías con Isolation Forest y métricas estadísticas.',
          'Modelos de regresión multivariable por variable para evaluar coherencia (scikit-learn).',
          'Pronóstico temporal con Holt-Winters (statsmodels).',
          'Índice de Calidad del Dato (ICD) de 0 a 1 por variable y región, con mapas y rankings en Streamlit.'
        ],
        en: [
          'Cleaning, normalisation and validation of the official datos.gov.co dataset.',
          'Anomaly detection with Isolation Forest and statistical metrics.',
          'Per-variable multivariate regression models to check consistency (scikit-learn).',
          'Time-series forecasting with Holt-Winters (statsmodels).',
          'Data Quality Index (ICD) from 0 to 1 per variable and region, with maps and rankings in Streamlit.'
        ]
      },
      outcome: {
        es: 'Proyecto para el Concurso Datos al Ecosistema 2025, con 30 commits, notebooks, modelos y exportables.',
        en: 'Project for the Datos al Ecosistema 2025 contest, with 30 commits, notebooks, models and exports.'
      },
      stack: ['Python', 'pandas', 'scikit-learn', 'Isolation Forest', 'statsmodels', 'GeoPandas', 'Plotly', 'Streamlit'],
      demo: 'icd',
      demoNote: {
        es: 'Datos sintéticos. El puntaje de anomalía usa la distancia robusta a la mediana (MAD), una versión simplificada de la idea.',
        en: 'Synthetic data. The anomaly score uses robust distance to the median (MAD), a simplified version of the idea.'
      }
    },
    {
      id: 'educontrol',
      code: 'API-EDU',
      repo: 'educontrol',
      domains: ['software', 'data'],
      featured: false,
      kind: { es: 'Backend · Arquitectura', en: 'Backend · Architecture' },
      title: { es: 'EduControl — API de pagos escolares con FastAPI y PostgreSQL', en: 'EduControl — school payments API with FastAPI and PostgreSQL' },
      summary: {
        es: 'MVP para gestionar obligaciones y pagos de una institución educativa: transacciones ACID, bloqueo de filas, RBAC y auditoría inmutable.',
        en: 'MVP to manage a school\'s fees and payments: ACID transactions, row locking, RBAC and an immutable audit log.'
      },
      problem: {
        es: 'Con dinero de por medio no se permiten errores de redondeo, pagos que superen el saldo ni borrados sin rastro.',
        en: 'When money is involved there is no room for rounding errors, payments that exceed the balance or deletions without a trace.'
      },
      approach: {
        es: [
          'Esquema relacional en 3FN (9 tablas + vista de saldos) con migraciones Alembic.',
          'Valores monetarios en NUMERIC(12,2) y Decimal (float prohibido); el saldo siempre se calcula, nunca se guarda.',
          'SELECT … FOR UPDATE al registrar o anular pagos para evitar condiciones de carrera.',
          'RBAC con Administrador, Tesorero y Acudiente; cada acudiente solo ve a sus estudiantes.',
          'Anulación lógica con justificación y bitácora de auditoría; JWT y bcrypt; PostgreSQL 16 en Docker Compose; pruebas automatizadas.'
        ],
        en: [
          '3NF relational schema (9 tables + balance view) with Alembic migrations.',
          'Money stored as NUMERIC(12,2) and Decimal (no floats); the balance is always computed, never stored.',
          'SELECT … FOR UPDATE when registering or voiding payments to prevent race conditions.',
          'RBAC with Administrator, Treasurer and Guardian; each guardian only sees their own students.',
          'Soft voiding with mandatory justification and an audit log; JWT and bcrypt; PostgreSQL 16 on Docker Compose; automated tests.'
        ]
      },
      outcome: {
        es: 'Informe técnico de arquitectura más un prototipo funcional con API documentada en OpenAPI.',
        en: 'Architecture technical report plus a working prototype with an OpenAPI-documented API.'
      },
      stack: ['FastAPI', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'Docker', 'JWT', 'pytest'],
      demo: 'race',
      demoNote: {
        es: 'Dos cajeros cobran la misma obligación al mismo tiempo. Activa o desactiva el bloqueo de fila y compara.',
        en: 'Two cashiers charge the same obligation at the same time. Toggle the row lock and compare.'
      }
    },
    {
      id: 'stream',
      code: 'BIG-KAFKA',
      repo: 'bigdata',
      domains: ['data'],
      featured: false,
      kind: { es: 'Big Data · Tiempo real', en: 'Big Data · Real time' },
      title: { es: 'Tráfico vehicular de peajes en tiempo real con Kafka y Spark Streaming', en: 'Real-time toll traffic with Kafka and Spark Streaming' },
      summary: {
        es: 'Pipeline de streaming sobre datos abiertos de la ANI: un productor Kafka publica los registros y Spark los agrega por peaje en ventanas de 5 minutos.',
        en: 'Streaming pipeline on open ANI data: a Kafka producer publishes records and Spark aggregates them per toll in 5-minute windows.'
      },
      problem: {
        es: 'Analizar el tráfico de los peajes del país a medida que llegan los datos, no en lotes al final del día.',
        en: 'Analyse traffic at the country\'s tolls as the data arrives, not in end-of-day batches.'
      },
      approach: {
        es: [
          'Productor en Python (pandas + kafka-python) que descarga, limpia y publica el dataset "Tráfico Vehicular ANI" como JSON.',
          'Topic trafico_vehicular en Apache Kafka coordinado por Zookeeper.',
          'Spark Structured Streaming consume el topic y calcula el total de vehículos por peaje en ventanas de 5 minutos.'
        ],
        en: [
          'Python producer (pandas + kafka-python) that downloads, cleans and publishes the "Tráfico Vehicular ANI" dataset as JSON.',
          'trafico_vehicular topic on Apache Kafka coordinated by Zookeeper.',
          'Spark Structured Streaming consumes the topic and computes total vehicles per toll in 5-minute windows.'
        ]
      },
      outcome: {
        es: 'Pipeline de extremo a extremo documentado, con instrucciones de configuración y ejecución.',
        en: 'Documented end-to-end pipeline with setup and run instructions.'
      },
      stack: ['Apache Kafka', 'Apache Spark', 'Python', 'pandas', 'Streaming', 'Datos abiertos'],
      demo: 'stream',
      demoNote: {
        es: 'Simulación del flujo con valores aleatorios: no son datos reales de la ANI.',
        en: 'Flow simulation with random values: not real ANI data.'
      }
    },
    {
      id: 'odonto',
      code: 'ARQ-HEX',
      repo: 'odontocitas-prototipo',
      domains: ['software'],
      featured: false,
      kind: { es: 'Arquitectura de software', en: 'Software architecture' },
      title: { es: 'OdontoCitas — agenda odontológica con arquitectura hexagonal', en: 'OdontoCitas — dental scheduling with hexagonal architecture' },
      summary: {
        es: 'Prototipo funcional para un consultorio de Cali: reserva en 3 pasos sin dobles citas, máquina de estados de la cita, ficha clínica y reportes.',
        en: 'Working prototype for a dental office in Cali: 3-step booking with no double bookings, appointment state machine, clinical record and reports.'
      },
      problem: {
        es: 'Un consultorio con 6 especialistas agendaba por WhatsApp y libreta: había cruces de horario, alrededor de un 22 % de ausentismo e historiales fragmentados.',
        en: 'An office with 6 specialists booked via WhatsApp and a notebook: schedule clashes, around 22 % no-shows and fragmented records.'
      },
      approach: {
        es: [
          'Monolito modular en capas con arquitectura hexagonal (puertos y adaptadores), sin sobreingeniería.',
          'Atributos de calidad trazados a la interfaz: confiabilidad (Unit of Work) y bloqueo inmediato de franjas.',
          'Ciclo de vida de la cita: Pendiente → Confirmada → En atención → Atendida, o Cancelada / No asistió.',
          'Odontograma rápido, exportación CSV y vista imprimible con métricas de asistencia.'
        ],
        en: [
          'Layered modular monolith with hexagonal architecture (ports and adapters), avoiding over-engineering.',
          'Quality attributes traced to the UI: reliability (Unit of Work) and immediate slot locking.',
          'Appointment lifecycle: Pending → Confirmed → In care → Attended, or Cancelled / No-show.',
          'Quick odontogram, CSV export and printable view with attendance metrics.'
        ]
      },
      outcome: {
        es: 'Prototipo interactivo que funciona 100 % en el navegador.',
        en: 'Interactive prototype that runs 100 % in the browser.'
      },
      stack: ['JavaScript', 'Arquitectura hexagonal', 'Patrones de diseño', 'UX', 'HTML/CSS'],
      demo: 'fsm',
      demoNote: {
        es: 'Solo se permiten las transiciones válidas de la máquina de estados.',
        en: 'Only valid state-machine transitions are allowed.'
      }
    },
    {
      id: 'nexora',
      code: 'APP-POS',
      repo: 'NexoraPOSFInal',
      repos: ['NexoraPOSFInal', 'App_Nexora', 'NexoraPOS'],
      domains: ['software'],
      featured: false,
      kind: { es: 'Móvil multiplataforma', en: 'Cross-platform mobile' },
      title: { es: 'Nexora POS — punto de venta en Kotlin Multiplatform, Android y SwiftUI', en: 'Nexora POS — point of sale in Kotlin Multiplatform, Android and SwiftUI' },
      summary: {
        es: 'El mismo producto construido en tres stacks móviles (tres repositorios), con persistencia local y varias iteraciones de diseño.',
        en: 'The same product built on three mobile stacks (three repositories), with local persistence and several design iterations.'
      },
      problem: {
        es: 'Los pequeños comercios necesitan un POS simple que funcione sin conexión en el dispositivo que ya tienen.',
        en: 'Small shops need a simple POS that works offline on the device they already own.'
      },
      approach: {
        es: [
          'NexoraPOSFInal: Kotlin/Compose Multiplatform para Android, iOS y escritorio (JVM), con base de datos SQL (v3).',
          'App_Nexora: versión Android nativa con Gradle (Kotlin DSL) y Room.',
          'NexoraPOS: contraparte iOS en SwiftUI.',
          'Rediseño visual con tema claro, colores planos y acentos vibrantes.'
        ],
        en: [
          'NexoraPOSFInal: Kotlin/Compose Multiplatform for Android, iOS and desktop (JVM), with a SQL database (v3).',
          'App_Nexora: native Android version with Gradle (Kotlin DSL) and Room.',
          'NexoraPOS: iOS counterpart in SwiftUI.',
          'Visual redesign with a light theme, flat colours and vibrant accents.'
        ]
      },
      outcome: {
        es: 'Tres implementaciones del mismo dominio, útiles para comparar arquitecturas móviles.',
        en: 'Three implementations of the same domain, useful for comparing mobile architectures.'
      },
      stack: ['Kotlin', 'Compose Multiplatform', 'Android', 'Room', 'Swift', 'SwiftUI'],
      demo: 'pos',
      demoNote: { es: 'Toca los productos para armar una venta.', en: 'Tap products to build a sale.' }
    }
  ],

  domains: [
    { id: 'all', es: 'Todos', en: 'All' },
    { id: 'control', es: 'Robótica y control', en: 'Robotics & control' },
    { id: 'software', es: 'Software', en: 'Software' },
    { id: 'ai', es: 'IA y visión', en: 'AI & vision' },
    { id: 'data', es: 'Datos', en: 'Data' }
  ],

  skills: [
    { id: 'ctl', icon: '◐', es: 'Robótica, control y automatización', en: 'Robotics, control & automation',
      items: ['ROS 2', 'Inverse kinematics', 'RViz', 'PID / MPC', 'PLC', 'Modbus RTU', 'SCADA / HMI', 'Instrumentación ISA-5.1'] },
    { id: 'be', icon: '⇄', es: 'Backend y bases de datos', en: 'Backend & databases',
      items: ['NestJS', 'TypeORM', 'FastAPI', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'JWT', 'Swagger'] },
    { id: 'fe', icon: '{ }', es: 'Frontend y móvil', en: 'Frontend & mobile',
      items: ['React', 'Tailwind CSS v4', 'Vite', 'JavaScript', 'Kotlin', 'Compose Multiplatform', 'SwiftUI', 'Angular'] },
    { id: 'ai', icon: '◎', es: 'IA y visión por computador', en: 'AI & computer vision',
      items: ['Python', 'YOLO11', 'ByteTrack', 'OpenCV', 'scikit-learn', 'Isolation Forest', 'Streamlit', 'Google Colab'] },
    { id: 'data', icon: '▤', es: 'Datos y big data', en: 'Data & big data',
      items: ['pandas', 'Apache Kafka', 'Apache Spark', 'statsmodels', 'GeoPandas', 'Plotly', 'Jupyter', 'Datos abiertos'] },
    { id: 'ops', icon: '⌬', es: 'Infraestructura y redes', en: 'Infrastructure & networks',
      items: ['Docker', 'Linux', 'Git / GitHub', 'pytest', 'Cisco CCNP', 'OSPF / BGP', 'MATLAB / Simulink', 'Unity'] }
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
    'stats.flag': 'proyectos insignia', 'stats.deg': 'ingenierías', 'stats.dom': 'repositorios públicos', 'stats.demo': 'demos interactivas',
    'work.kicker': '01 — Proyectos insignia',
    'work.title': 'Trabajo seleccionado',
    'work.lead': 'Ocho proyectos elegidos entre mis 86 repositorios de GitHub por su profundidad técnica y su cercanía a problemas reales. Abre cualquiera para ver el caso completo, probar su demo e ir al código.',
    'work.open': 'Ver caso + demo', 'work.empty': 'Ningún proyecto usa esa tecnología todavía.',
    'work.filtered': 'Filtrando por', 'work.clear': 'Quitar filtro',
    'case.problem': 'Problema', 'case.approach': 'Enfoque', 'case.outcome': 'Resultado', 'case.stack': 'Stack',
    'case.demo': 'Demo interactiva', 'case.repo': 'Ver código en GitHub', 'case.repos': 'Repositorios', 'case.prev': 'Anterior', 'case.next': 'Siguiente', 'case.close': 'Cerrar',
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
    'stats.flag': 'flagship projects', 'stats.deg': 'engineering degrees', 'stats.dom': 'public repositories', 'stats.demo': 'interactive demos',
    'work.kicker': '01 — Flagship projects',
    'work.title': 'Selected work',
    'work.lead': 'Eight projects picked from my 86 GitHub repositories for their technical depth and closeness to real problems. Open any of them to read the full case, try its demo and jump to the code.',
    'work.open': 'Case + demo', 'work.empty': 'No project uses that technology yet.',
    'work.filtered': 'Filtering by', 'work.clear': 'Clear filter',
    'case.problem': 'Problem', 'case.approach': 'Approach', 'case.outcome': 'Outcome', 'case.stack': 'Stack',
    'case.demo': 'Interactive demo', 'case.repo': 'View code on GitHub', 'case.repos': 'Repositories', 'case.prev': 'Previous', 'case.next': 'Next', 'case.close': 'Close',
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
