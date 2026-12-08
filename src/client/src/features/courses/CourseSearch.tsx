import { useState } from 'react'
import { Autocomplete, Box, TextField, Typography, alpha } from '@mui/material'
import { useNavigate, useSearchParams } from 'react-router'
import type { Course } from '../../types/course'
import CourseCover from './CourseCover'
import { matchesSearch } from './matchesSearch'
import { useCourses } from './useCourses'

// Quantos cursos o menu mostra no máximo; o resto o usuário vê apertando Enter (vai para /courses).
const MAX_SUGGESTIONS = 8

// Busca da navbar. Lê o termo atual da URL e recria o campo quando ele muda
// (ex.: voltar no navegador), assim o texto da barra sempre bate com a página.
export default function CourseSearch() {
  const [searchParams] = useSearchParams()
  const currentSearch = searchParams.get('search') ?? ''

  return <CourseSearchField key={currentSearch} initialSearch={currentSearch} />
}

function CourseSearchField({ initialSearch }: { initialSearch: string }) {
  const navigate = useNavigate()
  // Mesma query (mesma queryKey) da CoursesPage: o TanStack Query reaproveita o cache, sem chamada extra.
  const { data: courses = [], isPending } = useCourses()
  const [inputValue, setInputValue] = useState(initialSearch)
  const [open, setOpen] = useState(false)

  const term = inputValue.trim()

  const goToSearch = (search: string) => {
    const trimmed = search.trim()
    navigate(trimmed ? `/courses?search=${encodeURIComponent(trimmed)}` : '/courses')
  }

  return (
    // freeSolo: o usuário pode digitar qualquer coisa e apertar Enter, não é obrigado a escolher um item.
    <Autocomplete<Course, false, false, true>
      freeSolo
      options={courses}
      loading={isPending}
      // Menu só abre com algo digitado: campo vazio não mostra a lista inteira de cursos.
      open={open && term !== ''}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      // Valor sempre null: a barra não "guarda" o curso escolhido, ela só navega.
      // Sem isso o MUI escreveria o título do curso de volta no campo depois da navegação.
      value={null}
      inputValue={inputValue}
      onInputChange={(_, value) => setInputValue(value)}
      // A filtragem é nossa (a mesma regra da CoursesPage), não a padrão do MUI.
      filterOptions={(options, state) =>
        options.filter(course => matchesSearch(course.title, state.inputValue.trim())).slice(0, MAX_SUGGESTIONS)
      }
      getOptionLabel={option => (typeof option === 'string' ? option : option.title)}
      // string = Enter com texto livre; Course = clicou (ou Enter) num item do menu.
      onChange={(_, value) => {
        if (value === null) return
        // Enter com texto livre: catálogo filtrado pelo termo.
        if (typeof value === 'string') {
          goToSearch(value)
          return
        }
        // Escolheu um curso no menu: vai direto para a página dele e limpa o campo.
        setInputValue('')
        navigate(`/courses/${value.id}`)
      }}
      blurOnSelect
      noOptionsText="Nenhum curso encontrado"
      loadingText="Carregando cursos..."
      renderOption={({ key, ...props }, course) => (
        <Box component="li" key={key} {...props} sx={{ gap: 1.5 }}>
          {/* Decorativa: o título logo ao lado já diz qual é o curso. */}
          <CourseCover course={course} variant="thumb" decorative />
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap>{course.title}</Typography>
            {course.description && (
              <Typography variant="body2" color="text.secondary" noWrap>
                {course.description}
              </Typography>
            )}
          </Box>
        </Box>
      )}
      renderInput={params => (
        // Sem name e sem type="search": é por eles que o navegador guarda e sugere o histórico.
        // O Autocomplete já coloca autoComplete="off" no input.
        <TextField
          {...params}
          size="small"
          placeholder="Buscar cursos pelo nome"
          // aria-label vai no <input> (htmlInput), não na div do TextField, senão o leitor de tela não anuncia.
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Buscar cursos pelo nome' },
          }}
        />
      )}
      sx={{
        flexGrow: 1,
        maxWidth: 420,
        '& .MuiOutlinedInput-root': {
          bgcolor: theme => alpha(theme.palette.text.primary, 0.04),
        },
      }}
    />
  )
}
