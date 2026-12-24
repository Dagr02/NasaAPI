const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
    <p role="alert" className="col-span-full text-center text-danger p-8">
        {message}
    </p>
)

export default ErrorMessage
