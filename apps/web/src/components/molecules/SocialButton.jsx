import Button from '../atoms/Button'

function SocialButton({ provider, iconSrc }) {
  return (
    <Button
      className='h-auto flex-col gap-1 px-3 py-2 text-sm'
      type='button'
      variant='ghost'
    >
      <img alt='' className='size-7 object-contain' src={iconSrc} />
      <span>{provider}</span>
    </Button>
  )
}

export default SocialButton