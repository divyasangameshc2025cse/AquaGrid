const Page = ({ title, children }) => {
  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      {children}
    </section>
  )
}

export default Page
