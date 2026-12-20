import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Text } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { colors } from '../theme.js'
export default function EditProfile() {
  const router = useRouter()
  const { user, updateProfile } = useAuth()
  const [form,setForm] = useState({first_name:user.first_name || '',last_name:user.last_name || '',email:user.email || ''})
  const [error,setError] = useState(null)
  const [busy,setBusy] = useState(false)
  const [fields,setFields] = useState({})
  async function save() {
    if (busy) return
    setBusy(true); setError(null); setFields({})
    try { await updateProfile(form); router.back() }
    catch (e) { setError(e.message); setFields(e.data || {}) }
    finally { setBusy(false) }
  }
  return <FormScreen>
    {['first_name','last_name','email'].map(name => <Field key={name}
      label={ {first_name:'Имя',last_name:'Фамилия',email:'Email'}[name] }
      value={form[name]} onChangeText={value => setForm(old => ({...old,[name]:value}))}
      keyboardType={name === 'email' ? 'email-address' : 'default'}
      autoCapitalize={name === 'email' ? 'none' : 'words'}
      error={Array.isArray(fields[name]) ? fields[name].join(' ') : fields[name]} />)}
    {error && <Text style={{color:colors.danger}}>{error}</Text>}
    <Button title="Сохранить" loading={busy} onPress={save}/>
  </FormScreen>
}
