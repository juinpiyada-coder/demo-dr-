import FormInput from './FormInput';

export default function FormDatePicker(props) {
  return <FormInput {...props} type={props.type || 'date'} />;
}
