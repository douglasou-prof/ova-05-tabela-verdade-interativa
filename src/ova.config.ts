export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 5,
  slug: "ova-05-tabela-verdade-interativa",
  titulo: "Conversor Lógico de Tabela-Verdade (E, OU, NÃO)",
  tituloCurto: "Tabela-Verdade",
  subtitulo: "Ligue interruptores, teste portas lógicas e complete a tabela-verdade.",
  disciplina: "Algoritmos e Lógica de Programação",
  disciplinasVinculadas: ["Algoritmos e Lógica de Programação", "Matemática Discreta"],
  descricao:
    "Laboratório com interruptores visuais, lâmpadas e portas lógicas E, OU e NÃO para explorar combinações booleanas e preencher a tabela-verdade de expressões.",
  objetivos: [
    "Interpretar os operadores lógicos E, OU e NÃO.",
    "Construir tabelas-verdade de expressões booleanas simples.",
    "Relacionar circuitos elétricos ao conceito de proposição lógica.",
    "Avaliar expressões compostas com parênteses.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-05-tabela-verdade-interativa",
}
